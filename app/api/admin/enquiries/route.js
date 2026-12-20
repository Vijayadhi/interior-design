import { adminSession } from "../../../../lib/auth";
import { checkOrigin, readJson } from "../../../../lib/requests";
import { statuses } from "../../../../lib/content";
import { db } from "../../../../lib/db";

export async function PATCH(request) {
  if (!checkOrigin(request) || !(await adminSession())) return Response.json({ error: "Sign in to manage enquiries." }, { status: 403 });
  const body = await readJson(request);
  if (typeof body?.id !== "string" || !statuses.includes(body.status)) return Response.json({ error: "Choose a valid enquiry status." }, { status: 422 });
  if (!db().prepare("UPDATE enquiries SET status = ? WHERE id = ?").run(body.status, body.id).changes) {
    return Response.json({ error: "Enquiry not found." }, { status: 404 });
  }
  return Response.json({ ok: true });
}
