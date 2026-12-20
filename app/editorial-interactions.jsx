"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLink, navigation } from "./brand";

export function SiteMenu() {
  const dialog = useRef(null);
  return <>
    <button className="menu-trigger" type="button" aria-label="Menu" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
      <Menu size={21} strokeWidth={1.5} aria-hidden="true" /> <span>Menu</span>
    </button>
    <dialog className="site-menu" ref={dialog} aria-label="Site menu" onClick={event => {
      if (event.target === event.currentTarget) dialog.current.close();
    }}>
      <div className="site-menu-panel">
        <div className="site-menu-heading"><BrandLink onNavigate={() => dialog.current.close()} />
          <button className="round-link" type="button" aria-label="Close menu" autoFocus onClick={() => dialog.current.close()}><X size={20} /></button>
        </div>
        <nav aria-label="Main navigation">{navigation.map(({ label, href }) =>
          <Link key={href} href={href} onClick={() => dialog.current.close()}>{label}<ArrowUpRight aria-hidden="true" size={27} /></Link>
        )}</nav>
      </div>
    </dialog>
  </>;
}
