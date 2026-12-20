import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { adminSession } from "../../../../lib/auth";
import { checkOrigin, readBody, readJson } from "../../../../lib/requests";
import { placements } from "../../../../lib/content";
import { db } from "../../../../lib/db";
import { siteProjects } from "../../../../lib/site-data";
const maxBytes = 8 * 1024 * 1024;
const error = (message, status) => Response.json({ error: message }, { status });

export async function POST(request) {
  const session = checkOrigin(request) && await adminSession();
  if (!session) return error("Sign in to upload images.", 403);
  const contentType = request.headers.get("content-type") || "";
  if (!/^multipart\/form-data\s*;/i.test(contentType)) return error("Choose an image to upload.", 415);
  const body = await readBody(request, maxBytes + 65536);
  if (!body) return error("Images may be up to 8 MB.", 413);
  const form = await new Response(body, { headers: { "content-type": contentType } }).formData().catch(() => null);
  const file = form?.get("image");
  const placement = form?.get("placement");
  const project = String(form?.get("project") || "");
  const alt = String(form?.get("alt") || "").trim();
  if (!Object.hasOwn(placements, placement) || !(file instanceof File) || !file.size || alt.length < 5 || alt.length > 180) {
    return error("Choose an image, placement and descriptive alt text.", 422);
  }
  const projectSlot = placement === "cover" || placement === "gallery";
  if (projectSlot ? !siteProjects().some(item => item.slug === project) : Boolean(project)) return error("Choose a valid project.", 422);
  if (file.size > maxBytes) return error("Images may be up to 8 MB.", 413);
  const rule = placements[placement];
  let image;
  try {
    const input = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 30_000_000 });
    const info = await input.metadata();
    if (!["jpeg", "png", "webp"].includes(info.format) || info.pages > 1) return error("Use a still JPG, PNG or WebP image.", 422);
    const dimensions = info.autoOrient || info;
    if (dimensions.width !== rule.width || dimensions.height !== rule.height) {
      return error("Upload an image sized " + rule.width + " × " + rule.height + " pixels for this placement.", 422);
    }
    image = await input.autoOrient().webp({ quality: 84 }).toBuffer();
  } catch {
    return error("The image could not be decoded.", 422);
  }
  if ((await adminSession())?.digest !== session.digest) return error("Sign in to upload images.", 403);
  const id = randomUUID();
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try {
    if (placement !== "gallery") database.prepare("DELETE FROM media WHERE placement = ? AND project = ?").run(placement, project);
    database.prepare("INSERT INTO media (id, placement, project, alt, width, height, image) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, placement, project, alt, rule.width, rule.height, image);
    database.exec("COMMIT");
  } catch (cause) {
    database.exec("ROLLBACK");
    throw cause;
  }
  return Response.json({ id }, { status: 201 });
}

export async function DELETE(request) {
  if (!checkOrigin(request) || !(await adminSession())) return error("Sign in to manage images.", 403);
  const body = await readJson(request);
  if (typeof body?.id !== "string") return error("Choose an image.", 422);
  if (!db().prepare("DELETE FROM media WHERE id = ?").run(body.id).changes) return error("Image already removed.", 404);
  return Response.json({ ok: true });
}
