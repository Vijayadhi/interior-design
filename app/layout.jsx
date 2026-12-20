import "./globals.css";
import "./editorial.css";
import localFont from "next/font/local";
import { description, siteUrl, studio } from "../lib/content";

const instrument = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--instrument", display: "swap",
});
const dmSans = localFont({
  src: "./fonts/dm-sans.woff2", weight: "400 700", variable: "--dm-sans", display: "swap",
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: studio + " | Interior Design", template: "%s | " + studio },
  description,
  robots: process.env.INDEX_SITE === "true" ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", siteName: studio, title: studio + " | Interior Design", description, images: ["/brand/social.png"] },
  twitter: { card: "summary_large_image", images: ["/brand/social.png"] },
};
export default function Layout({ children }) {
  return <html lang="en" className={instrument.variable + " " + dmSans.variable}><body>{children}</body></html>;
}
