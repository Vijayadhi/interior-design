import { Footer, Header } from "../site-chrome";
import { ProjectGrid } from "../project-grid";
import { siteProjects, projectCover, projectMedia } from "../../lib/site-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "All projects", alternates: { canonical: "/projects" } };

export default function Projects() {
  const media = projectMedia();
  const projects = siteProjects().map(item => ({...item, cover:projectCover(item,media)}));
  return <div className="editorial-site"><a className="skip" href="#main">Skip to content</a><Header/>
    <main className="editorial-wrap project-archive" id="main"><p className="section-kicker">Portfolio</p><h1>All <em>projects.</em></h1>
      <ProjectGrid projects={projects}/></main><Footer showContact/></div>;
}
