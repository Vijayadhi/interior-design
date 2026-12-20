import "server-only";
import { projects as starterProjects } from "./content";
import { socialProfiles } from "./contact-fields";
import { db, siteMedia } from "./db";

export function siteProjects() {
  const stored = db().prepare("SELECT rowid AS publicationOrder, * FROM projects ORDER BY updated_at DESC, slug").all();
  const existing = new Map(stored.map(item => [item.slug, item]));
  const projects = starterProjects.map(project => ({ ...project, ...existing.get(project.slug), publicationOrder: 0 }));
  const starterSlugs = new Set(starterProjects.map(project => project.slug));
  return [...projects, ...stored.filter(item => !starterSlugs.has(item.slug)).map(item => ({ ...item }))];
}

export function projectCover(project, media) {
  const cover = media.find(item => item.placement === "cover" && item.project === project.slug);
  if (cover) return cover;
  return project.image ? { src: "/images/" + project.image + ".webp", alt: project.alt } : null;
}

export function projectMedia() {
  return siteMedia().filter(item => item.placement === "cover" || item.placement === "gallery");
}

export function studioContact() {
  const row = db().prepare("SELECT details FROM studio_contact WHERE id = 1").get();
  return row ? JSON.parse(row.details) : {};
}

export function contactProfiles(contact) {
  return socialProfiles.filter(({ key }) => contact[key]).map(({ key, label }) => ({ label, url: contact[key] }));
}

export function studioFigures(projects) {
  const saved = db().prepare("SELECT figures FROM studio_figures WHERE id=1").get();
  if (!saved) return {
    source: "reference",
    rows: [
      { label: "Years of Interior Experience", value: 10, suffix: "+" },
      { label: "Satisfied Valued Clients", value: 98, suffix: "%" },
      { label: "Active Interior Projects", value: 50, suffix: "+" },
      { label: "Happy Clients", value: 50, suffix: "K+" },
    ],
  };
  const figures = JSON.parse(saved.figures);
  if (Array.isArray(figures)) return { source: "custom", rows: figures };
  const uploadedCovers = new Set(db().prepare("SELECT project FROM media WHERE placement = 'cover'").all().map(row => row.project));
  return { source: "automatic", rows: [
    { label: "Portfolio projects", value: projects.length },
    { label: "Space categories", value: new Set(projects.map(item => item.kind)).size },
    { label: "Design services", value: new Set(projects.map(item => item.service)).size },
    { label: "Featured spaces", value: projects.filter(item => item.featured !== 0 && (item.image || item.cover || uploadedCovers.has(item.slug))).length },
  ] };
}
