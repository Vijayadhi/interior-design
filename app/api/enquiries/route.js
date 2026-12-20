import { randomUUID } from "node:crypto";
import { checkOrigin } from "../../../lib/auth";
import { db } from "../../../lib/db";
const services = ["Residential design", "Commercial design", "Renovation & furnishing", "Something else"];

export async function POST(request) {
  if (!checkOrigin(request)) return Response.json({ error: "Request origin could not be verified." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Invalid form data." }, { status: 400 });
  if (body.website) return Response.json({ ok: true });
  const { name, email, service, message } = Object.fromEntries(["name","email","service","message"].map(key => [key, typeof body[key] === "string" ? body[key].trim() : ""]));
  if (name.length < 2 || name.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !services.includes(service) || message.length < 15 || message.length > 3000) {
    return Response.json({ error: "Check your contact details and include at least 15 characters about your project." }, { status: 422 });
  }
  db().prepare("INSERT INTO enquiries (id, name, email, service, message) VALUES (?, ?, ?, ?, ?)").run(randomUUID(), name, email, service, message);
  return Response.json({ ok: true }, { status: 201 });
}
