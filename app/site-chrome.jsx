import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { studio } from "../lib/content";
import { contactProfiles, studioContact } from "../lib/site-data";
import { BrandLink, navigation } from "./brand";
import { SectionLink, SiteMenu } from "./editorial-interactions";
import { FooterSignature } from "./design-studies";
import { ScrollMotion } from "./scroll-motion";
import { CursorSmoke } from "./cursor-smoke";

export function Header({ overlay = false }) {
  return <header className={"site-header" + (overlay ? " site-header-overlay" : "")} id="top">
    <ScrollMotion />
    <div className="site-header-row">
      <SiteMenu />
      <BrandLink light={overlay} />
      <SectionLink href="/#contact" className="header-enquire">Get in touch <ArrowUpRight size={16} aria-hidden="true" /></SectionLink>
    </div>
  </header>;
}

export function ContactDetails({ contact }) {
  const profiles = contactProfiles(contact);
  if (!contact.email && !contact.phone && !contact.address && !profiles.length) return null;
  return <address className="public-contact">
    {contact.email && <a href={"mailto:" + contact.email}>{contact.email}</a>}
    {contact.phone && <a href={"tel:" + contact.phone.replace(/[^+\d]/g, "")}>{contact.phone}</a>}
    {contact.address && <span className="public-address">{contact.address}</span>}
    {profiles.length > 0 && <ul aria-label="Social profiles">{profiles.map(({ label, url }) =>
      <li key={label}><a href={url} rel="me">{label} <ArrowUpRight size={13} aria-hidden="true" /></a></li>
    )}</ul>}
  </address>;
}

export function Footer({ showContact = false }) {
  const contact = showContact ? studioContact() : null;
  return <><CursorSmoke /><footer className="site-footer" id="site-footer" data-scroll-scene="">
    <div className="editorial-wrap">
      <div className="footer-invitation">
        <p>Good rooms begin<br />with a conversation.</p>
        <SectionLink className="editorial-button button-cream" href="/#contact">Start a project <ArrowUpRight size={16} aria-hidden="true"/></SectionLink>
      </div>
      <div className="footer-navigation">
        <BrandLink light />
        <nav aria-label="Footer navigation">{navigation.map(({ href, label }) => <SectionLink key={href} href={href}>{label}</SectionLink>)}</nav>
        <a className="round-link" href="#main" aria-label="Back to top"><ArrowUp size={20} /></a>
      </div>
      {contact && <ContactDetails contact={contact} />}
      <FooterSignature />
      <div className="footer-bottom"><small>© {new Date().getFullYear()} {studio}</small><Link href="/projects">Project archive <ArrowUpRight size={14} aria-hidden="true" /></Link></div>
    </div>
  </footer></>;
}
