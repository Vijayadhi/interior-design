import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { description, siteUrl, studio } from "../lib/content";
import { siteMedia } from "../lib/db";
import { contactProfiles, projectCover, siteProjects, studioContact, studioFigures } from "../lib/site-data";
import { Opening, StudioFigures, RoomCarousel, PlaceSelector } from "./showcase";
import { ProjectGrid } from "./project-grid";
import { DesignStudies } from "./design-studies";
import { ContactForm, Reveal } from "./interactions";
import { ContactDetails, Footer, Header } from "./site-chrome";
import { StructuredData } from "./structured-data";

export const dynamic = "force-dynamic";

const heroFallback = {
  src: "/images/courtyard-living.webp",
  alt: "Sunlight filters through courtyard trees onto a linen sofa and low walnut table",
};

export function generateMetadata() {
  const hero = siteMedia().find(image => image.placement === "hero");
  const image = hero?.src || "/brand/social.png";
  return {
    alternates: { canonical: "/", types: { "application/json": "/api/portfolio" } },
    openGraph: { type: "website", siteName: studio, title: studio + " | Interior Design", description, url: "/", images: [{ url: image, alt: hero?.alt || studio }] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default function Home() {
  const media = siteMedia();
  const hero = media.find(image => image.placement === "hero");
  const feature = media.find(image => image.placement === "studio");
  const projects = siteProjects().map(item => ({ ...item, cover: projectCover(item, media) }));
  const latest = [...projects].sort((a,b) => b.publicationOrder - a.publicationOrder);
  const contact = studioContact();
  const profiles = contactProfiles(contact);
  const schema = {
    "@context": "https://schema.org", "@type": "Organization", "@id": new URL("/#studio", siteUrl).href,
    name: studio, url: siteUrl, description,
    logo: new URL("/brand/logo-color.png", siteUrl).href,
    image: new URL(hero?.src || heroFallback.src, siteUrl).href,
    email: contact.email || undefined, telephone: contact.phone || undefined,
    address: contact.address || undefined, sameAs: profiles.length ? profiles.map(profile => profile.url) : undefined,
  };
  return <div className="editorial-site">
    <StructuredData data={schema} />
    <a href="#main" className="skip">Skip to content</a>
    <div className="page-progress" aria-hidden="true" />
    <main id="main" tabIndex={-1}>
      <div className="hero-to-studio" data-scroll-scene="">
        <div className="intro-hero">
          <Header overlay />
          <section className="hero-stage" aria-labelledby="hero-title">
            <Image src={hero?.src || heroFallback.src} alt={hero?.alt || heroFallback.alt} fill preload sizes="100vw" className="stage-image" />
            <div className="hero-tones" />
            <Opening />
            <div className="editorial-wrap hero-layout">
              <div className="hero-message">
                <p className="section-kicker">Interior design studio</p>
                <h1 id="hero-title"><span><span>Interiors with</span></span><span><span>a sense of <em>place.</em></span></span></h1>
                <p>Residential and commercial spaces shaped by light, material and the way you live.</p>
                <div className="hero-actions">
                  <Link className="editorial-button button-cream" href="#work">Explore the work <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  <Link className="line-link" href="#contact">Discuss a project <ArrowUpRight size={16} aria-hidden="true" /></Link>
                </div>
              </div>
              <a href="#studio" className="round-link hero-scroll" aria-label="Scroll to the studio"><ArrowDown size={20} /></a>
            </div>
          </section>
        </div>
        <div className="studio-surface">
          <section className="editorial-wrap studio-intro" data-scroll-scene="" id="studio" aria-labelledby="studio-title">
            <div className="studio-aside">
              <p className="section-kicker">The studio</p>
              <div className="editorial-image studio-small"><Image src="/images/walnut-dining.webp" alt="Sunlit walnut dining table with a handmade vase" fill sizes="(max-width: 700px) 35vw, 18vw" /></div>
            </div>
            <div className="studio-story">
              <h2 id="studio-title"><span>Designed around</span> <em>real life.</em></h2>
              <p>We begin with how you want a room to feel and function. Then we bring proportion, natural materials and layers of light together, from the first plan through the final detail.</p>
              <Link className="line-link" href="#services">Discover our services <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="studio-portrait editorial-image">
              <Image src={feature?.src || "/images/studio.webp"} alt={feature?.alt || "Curved plaster stair and a light stone hallway"} fill sizes="(max-width: 700px) 65vw, 36vw" />
            </div>
          </section>
          <StudioFigures figures={studioFigures(projects)} />
        </div>
      </div>
      <RoomCarousel items={projects.filter(item => item.cover && item.featured !== 0)} />
      <PlaceSelector items={projects}/>
      <section className="portfolio-surface" id="work" aria-labelledby="work-title" data-scroll-scene="">
        <div className="editorial-wrap">
          <Reveal className="portfolio-heading"><p className="section-kicker">New listings</p>
            <div><h2 id="work-title">Spaces with <em>their own character.</em></h2><p>Explore the ideas, details and materials behind the portfolio.</p>
              <Link className="editorial-button button-ink archive-link" href="/projects">View all projects <ArrowUpRight size={17} aria-hidden="true"/></Link></div>
          </Reveal>
          <ProjectGrid projects={latest.slice(0,3)} />
        </div>
      </section>
      <DesignStudies />
      <section className="editorial-contact" id="contact" aria-labelledby="contact-title">
        <div className="editorial-wrap editorial-contact-grid">
          <Reveal><p className="section-kicker">Get in touch</p><h2 id="contact-title">Let’s make room <em>for what’s next.</em></h2>
            <p>Tell us about your space and where you are in the process.</p><ContactDetails contact={contact} /></Reveal>
          <ContactForm />
        </div>
      </section>
    </main>
    <Footer />
  </div>;
}
