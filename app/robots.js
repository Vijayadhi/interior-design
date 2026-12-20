import { siteUrl } from "../lib/content";

export const dynamic = "force-dynamic";

export default function robots() {
  const enabled = process.env.INDEX_SITE === "true";
  return {
    rules: { userAgent: "*", allow: enabled ? "/" : undefined, disallow: enabled ? ["/admin", "/api/admin", "/api/enquiries"] : "/" },
    sitemap: enabled ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}
