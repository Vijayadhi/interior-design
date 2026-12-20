import { adminSession } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { siteProjects } from "../../../../lib/site-data";
import { checkOrigin, readJson } from "../../../../lib/requests";

const error = (message, status) => Response.json({ error: message }, { status });
const value = input => typeof input === "string" ? input.trim() : "";

async function save(request, editing) {
  if (!checkOrigin(request) || !(await adminSession())) return error("Sign in to manage projects.", 403);
  const body = await readJson(request);
  const [title, kind, detail, service] = ["title", "kind", "detail", "service"].map(key => value(body?.[key]));
  if (title.length < 2 || title.length > 100 || !kind || kind.length > 60 ||
      detail.length < 10 || detail.length > 1000 || !service || service.length > 120) {
    return error("Check the project title, category, description and service.", 422);
  }
  const slug = editing ? value(body?.slug) : value(body?.slug).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
    return error("Use lowercase letters, numbers and hyphens for the project URL.", 422);
  }
  const existing = siteProjects().find(project => project.slug === slug);
  const exists = Boolean(existing);
  const budget = value(body?.budget ?? existing?.budget);
  const location = value(body?.location ?? existing?.location);
  const featured = body?.featured === undefined ? existing?.featured ?? 1 : Number(body.featured === true);
  if (budget.length > 60 || location.length > 100) return error("Shorten the budget or location.", 422);
  if (editing && !exists) return error("Project not found.", 404);
  if (!editing && exists) return error("That project URL is already in use.", 409);

  const database = db();
  const insert = "INSERT INTO projects (slug, title, kind, detail, service, budget, location, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
  if (editing) {
    database.prepare(insert + `
      ON CONFLICT (slug) DO UPDATE SET title = excluded.title, kind = excluded.kind,
        detail = excluded.detail, service = excluded.service, budget = excluded.budget, location = excluded.location, featured = excluded.featured, updated_at = CURRENT_TIMESTAMP
    `).run(slug, title, kind, detail, service, budget, location, featured);
  } else if (!database.prepare(insert + " ON CONFLICT (slug) DO NOTHING").run(slug, title, kind, detail, service, budget, location, featured).changes) {
    return error("That project URL is already in use.", 409);
  }
  return Response.json({ slug }, { status: editing ? 200 : 201 });
}

export function POST(request) {
  return save(request, false);
}

export function PATCH(request) {
  return save(request, true);
}
