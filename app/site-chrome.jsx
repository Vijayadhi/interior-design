import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Header({ overlay = false }) {
  return <header className={overlay ? "header header-overlay" : "header"}>
    <div className="wrap header-inner">
      <Link href="/" className="wordmark" aria-label="Stillform Studio home">STILLFORM<span> STUDIO</span></Link>
      <nav aria-label="Main navigation"><Link href="/#work">Work</Link><Link href="/#studio">Studio</Link><Link href="/#services">Services</Link></nav>
      <Link href="/#contact" className="header-contact">Get in touch <ArrowUpRight size={15} /></Link>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="footer"><div className="wrap footer-inner"><Link href="/" className="wordmark">STILLFORM<span> STUDIO</span></Link><span>© {new Date().getFullYear()} Stillform Studio</span><Link href="/#work">Back to work <ArrowUpRight size={15} /></Link></div></footer>;
}
