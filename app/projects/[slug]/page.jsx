import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projects } from "../../../lib/content";
import { siteMedia } from "../../../lib/db";
import { Footer, Header } from "../../site-chrome";
import { Reveal } from "../../interactions";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  const cover = siteMedia().find(image => image.placement === "cover" && image.project === slug);
  const image = cover?.src || "/images/" + project.image + ".webp";
  return {
    title: project.title, description: project.detail, alternates: { canonical: "/projects/" + slug },
    openGraph: { title: project.title, description: project.detail, url: "/projects/" + slug, images: [{ url: image, alt: cover?.alt || project.alt }] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  const media = siteMedia().filter(image => image.project === slug);
  const cover = media.find(image => image.placement === "cover");
  return <>
    <Header />
    <main className="wrap section project-detail">
      <Link className="text-link" href="/#work"><ArrowLeft size={16} /> Selected work</Link>
      <div className="section-heading"><div><p className="eyebrow"><span /> {project.kind}</p><h1>{project.title}</h1></div><p>{project.detail}</p></div>
      <div className="project-hero image-frame"><Image src={cover?.src || "/images/" + project.image + ".webp"} alt={cover?.alt || project.alt} fill preload sizes="(max-width: 1240px) 100vw, 1240px" /></div>
      <p className="project-service">{project.service}</p>
      <div className="gallery">{media.filter(image => image.placement === "gallery").map(image => <Reveal className="image-frame" key={image.id}><Image src={image.src} alt={image.alt} fill sizes="(max-width: 700px) 100vw, 50vw" /></Reveal>)}</div>
      <Link className="button button-dark" href="/#contact">Discuss your project <ArrowUpRight size={17} /></Link>
    </main>
    <Footer />
  </>;
}
