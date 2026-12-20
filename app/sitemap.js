import { projects, siteUrl } from "../lib/content";
export default function sitemap() {
  return ["/", ...projects.map(project => "/projects/" + project.slug)]
    .map(path => ({ url: new URL(path, siteUrl).href }));
}
