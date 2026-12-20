import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { siteUrl, studio } from "../../../lib/content";
import { projectCover, projectMedia, siteProjects } from "../../../lib/site-data";
import { Footer, Header } from "../../site-chrome";
import { Reveal } from "../../interactions";
import { StructuredData } from "../../structured-data";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = siteProjects().find(item => item.slug === slug);
  if (!project) notFound();
  const cover = projectCover(project, projectMedia());
  const title = project.title;
  const description = project.detail.length > 165 ? project.detail.slice(0, 162).trimEnd() + "…" : project.detail;
  const image = cover || { src: "/brand/social.png", alt: studio };
  return {
    title, description, alternates: { canonical: "/projects/" + slug },
    openGraph: { title, description, type: "website", siteName: studio, url: "/projects/" + slug, images: [{ url: image.src, alt: image.alt }] },
    twitter: { card: "summary_large_image", title, description, images: [image.src] },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = siteProjects().find(item => item.slug === slug);
  if (!project) notFound();
  const media = projectMedia().filter(image => image.project === slug);
  const cover = projectCover(project, media);
  const canonical = new URL("/projects/" + slug, siteUrl).href;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CreativeWork", name: project.title, description: project.detail, genre: project.kind, url: canonical,
        creator: { "@id": new URL("/#studio", siteUrl).href }, image: cover ? new URL(cover.src, siteUrl).href : undefined },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: studio, item: new URL("/", siteUrl).href },
        { "@type": "ListItem", position: 2, name: project.title, item: canonical },
      ] },
    ],
  };
  return <div className="editorial-site">
    <StructuredData data={schema} />
    <a href="#main" className="skip">Skip to content</a>
    <Header />
    <main id="main" tabIndex={-1} className="editorial-wrap project-feature">
      <Link className="line-link" href="/projects"><ArrowLeft size={16} aria-hidden="true" /> All projects</Link>
      <div className="project-feature-intro">
        <div><p className="section-kicker">{project.kind}</p><h1>{project.title}</h1></div>
        <div><p>{project.detail}</p><p className="section-kicker">{project.service}</p>
          {project.location && <p>{project.location}</p>}{project.budget && <p>Budget · {project.budget}</p>}</div>
      </div>
      {cover && <div className="editorial-image feature-cover" data-scroll-scene=""><Image src={cover.src} alt={cover.alt} fill preload sizes="(max-width: 1400px) 100vw, 1400px" /></div>}
      <div className="project-gallery">{media.filter(image => image.placement === "gallery").map(image => <Reveal className="editorial-image" key={image.id}><Image src={image.src} alt={image.alt} fill sizes="(max-width: 700px) 100vw, 50vw" /></Reveal>)}</div>
      <Link className="editorial-button button-ink" href="/#contact">Discuss your project <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </main>
    <Footer showContact />
  </div>;
}
