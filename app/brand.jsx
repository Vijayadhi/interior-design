import Image from "next/image";
import Link from "next/link";
import { studio } from "../lib/content";

export const navigation = [
  { label: "The studio", href: "/#studio" },
  { label: "Spaces", href: "/#services" },
  { label: "Projects", href: "/projects" },
  { label: "Design studies", href: "/#studies" },
  { label: "Contact", href: "/#contact" },
];

export function BrandLink({ light = false, className = "", onNavigate }) {
  return <Link href="/" className={"brand-link " + className} aria-label={studio + " home"} onClick={onNavigate}>
    <Image src={light ? "/brand/logo-white.png" : "/brand/logo-color.png"} width={528} height={160} alt="" unoptimized />
  </Link>;
}
