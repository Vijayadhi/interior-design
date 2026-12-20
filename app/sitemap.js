import { siteUrl } from "../lib/content";
import { siteProjects } from "../lib/site-data";

export const dynamic = "force-dynamic";

export default function sitemap() {
  return [
    { url: new URL("/", siteUrl).href },
    { url: new URL("/projects", siteUrl).href },
    ...siteProjects().map(project => ({
      url: new URL("/projects/" + project.slug, siteUrl).href,
      lastModified: project.updated_at ? new Date(project.updated_at.replace(" ", "T") + "Z") : undefined,
    })),
  ];
}
