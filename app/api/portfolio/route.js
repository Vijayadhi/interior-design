import { description, siteUrl, studio } from "../../../lib/content";
import { contactProfiles, projectCover, projectMedia, siteProjects, studioContact } from "../../../lib/site-data";

export function GET() {
  const contact = studioContact();
  const media = projectMedia();
  const projects = siteProjects().map(project => {
    const { slug, title, kind, detail, service } = project;
    const cover = projectCover(project, media);
    return {
      slug, title, category: kind, description: detail, service,
      location: project.location || null, budget: project.budget || null,
      url: new URL("/projects/" + slug, siteUrl).href,
      image: cover ? { url: new URL(cover.src, siteUrl).href, alt: cover.alt } : null,
    };
  });
  return Response.json({
    name: studio, description, url: new URL("/", siteUrl).href,
    contact: { email: contact.email || null, phone: contact.phone || null, address: contact.address || null, profiles: contactProfiles(contact) },
    projects,
  }, { headers: {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-cache",
    ...(process.env.INDEX_SITE !== "true" ? { "X-Robots-Tag": "noindex" } : {}),
  } });
}
