import { siteUrl } from "../lib/content";
export default function robots() {
  const enabled = process.env.INDEX_SITE === "true";
  return {
    rules: { userAgent: "*", allow: enabled ? "/" : undefined, disallow: enabled ? ["/admin", "/api/admin"] : "/" },
    sitemap: enabled ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}
