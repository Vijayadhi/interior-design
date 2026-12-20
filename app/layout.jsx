import "./globals.css";
import { description, siteUrl, studio } from "../lib/content";
export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: studio + " | Interior Design", template: "%s | " + studio },
  description,
  robots: process.env.INDEX_SITE === "true" ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", siteName: studio, title: studio + " | Interior Design", description },
  twitter: { card: "summary_large_image" },
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
