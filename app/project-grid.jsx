import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "./interactions";

export function ProjectGrid({ projects }) {
  return (
    <div className="editorial-projects">
      {projects.map(project => {
        const cover = project.cover;
        return <Reveal key={project.slug} className="editorial-project">
          <Link href={"/projects/" + project.slug} className="project-tile" data-scroll-scene="">
            {cover && <div className="editorial-image tile-image">
              <Image src={cover.src} alt={cover.alt} fill sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1024px) 46vw, 33vw" />
              <span className="round-link tile-arrow" aria-hidden="true"><ArrowUpRight size={24} /></span>
            </div>}
            <div className="tile-caption">
              <div><p className="section-kicker">{project.location || project.kind}</p><h3>{project.title}</h3></div>
              <span className="listing-budget">{project.budget || "Budget on request"} <ArrowUpRight size={16} aria-hidden="true" /></span>
            </div>
          </Link>
        </Reveal>;
      })}
    </div>
  );
}
