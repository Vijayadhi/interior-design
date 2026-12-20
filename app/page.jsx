import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { description, projects, siteUrl, studio } from "../lib/content";
import { siteMedia } from "../lib/db";
import { ContactForm, Reveal } from "./interactions";
import { Footer, Header } from "./site-chrome";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  const hero = siteMedia().find(image => image.placement === "hero");
  const image = hero?.src || "/images/hero.webp";
  return {
    alternates: { canonical: "/" },
    openGraph: { title: studio + " | Interior Design", description, url: "/", images: [{ url: image, alt: hero?.alt || "Stillform Studio living room concept" }] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default function Home() {
  const media = siteMedia();
  const hero = media.find(image => image.placement === "hero");
  const feature = media.find(image => image.placement === "studio");
  const schema = { "@context": "https://schema.org", "@type": "ProfessionalService", name: studio, url: siteUrl, description, image: new URL(hero?.src || "/images/hero.webp", siteUrl).href };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <a href="#main" className="skip">Skip to content</a>
    <Header overlay />
    <main id="main">
      <section className="hero">
        <Image src={hero?.src || "/images/hero.webp"} alt={hero?.alt || "Concrete living room with a sculptural ivory sofa and tall steel windows"} fill preload sizes="100vw" className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content wrap">
          <p className="eyebrow"><span /> Architecture &amp; Interiors</p>
          <h1>Spaces with<br /><em>quiet character.</em></h1>
          <p>Considered interiors for the way you live.</p>
          <Link className="button button-light" href="#work">Explore our work <ArrowUpRight size={17} /></Link>
        </div>
        <a className="scroll-link" href="#work" aria-label="Scroll to selected work"><ArrowDown size={20} /></a>
        <div className="hero-caption">Stillform Studio <span /> Interior design</div>
      </section>
      <section className="section wrap" id="work">
        <Reveal className="section-heading"><div><p className="eyebrow"><span /> Portfolio</p><h2>Selected work.</h2></div><p>Spaces shaped by thoughtful materials,<br className="desktop" /> natural light and the lives lived in them.</p></Reveal>
        <div className="project-grid">
          {projects.map(project => {
            const cover = media.find(image => image.placement === "cover" && image.project === project.slug);
            return <Reveal key={project.slug} className="project-card">
              <Link href={"/projects/" + project.slug}>
                <div className="image-frame"><Image src={cover?.src || "/images/" + project.image + ".webp"} alt={cover?.alt || project.alt} fill sizes="(max-width: 700px) 100vw, 34vw" /></div>
                <div className="project-label"><div><p className="eyebrow">{project.kind}</p><h3>{project.title}</h3></div><ArrowUpRight size={23} /></div>
              </Link>
            </Reveal>;
          })}
        </div>
      </section>
      <section className="studio-section" id="studio">
        <div className="wrap studio-grid">
          <Reveal className="studio-image image-frame"><Image src={feature?.src || "/images/studio.webp"} alt={feature?.alt || "Curved plaster stair and a light stone hallway"} fill sizes="(max-width: 700px) 100vw, 46vw" /></Reveal>
          <Reveal className="studio-copy"><p className="eyebrow"><span /> The studio</p><h2>Less, with<br /><em>intention.</em></h2><p>We’re an interior design studio interested in how a space feels as much as how it looks. Our work brings proportion, light and natural materials together to make rooms that feel grounded and personal.</p><Link className="text-link" href="#contact">Work with us <ArrowDownRight size={18} /></Link></Reveal>
        </div>
      </section>
      <section className="wrap section service-grid" id="services">
        <Reveal><p className="eyebrow"><span /> What we do</p><h2>Our services.</h2></Reveal>
        <Reveal className="service-list">
          <details open><summary>Residential design</summary><p>From a single room to a whole home, we develop the layout, palette, lighting and furnishings around your routines.</p></details>
          <details><summary>Commercial design</summary><p>Interiors for hospitality, retail and workspaces that reflect how your business operates and how you want visitors to feel.</p></details>
          <details><summary>Renovation &amp; furnishing</summary><p>We help rethink existing spaces, select durable finishes and source furnishings suited to the scale and use of each room.</p></details>
        </Reveal>
      </section>
      <section className="contact" id="contact"><div className="wrap contact-grid"><Reveal><p className="eyebrow"><span /> Get in touch</p><h2>Tell us about<br />your <em>space.</em></h2><p>Share where you are in the process and what you’d like your space to become.</p></Reveal><ContactForm /></div></section>
    </main>
    <Footer />
  </>;
}
