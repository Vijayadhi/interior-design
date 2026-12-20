import { adminSession } from "../../../../lib/auth";
import { socialProfiles } from "../../../../lib/contact-fields";
import { db } from "../../../../lib/db";
import { checkOrigin, readJson } from "../../../../lib/requests";

const error = (message, status) => Response.json({ error: message }, { status });

export async function PUT(request) {
  if (!checkOrigin(request) || !(await adminSession())) return error("Sign in to update contact information.", 403);
  const body = await readJson(request);
  if (!body) return error("Invalid contact settings.", 400);
  const contact = Object.fromEntries(["email", "phone", "address", ...socialProfiles.map(item => item.key)]
    .map(key => [key, typeof body[key] === "string" ? body[key].trim() : ""]));
  const { email, phone, address } = contact;
  if (email && (email.length > 254 || !/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(email))) return error("Enter a valid public email address.", 422);
  if (phone && (phone.length > 35 || !/^\+?[0-9 ().-]+$/.test(phone) || phone.replace(/\D/g, "").length < 5)) return error("Enter a valid phone number.", 422);
  if (address.length > 300) return error("Use up to 300 characters for the address.", 422);
  for (const { key, label, hosts } of socialProfiles) {
    if (!contact[key]) continue;
    let url;
    try {
      url = new URL(contact[key]);
    } catch {
      return error("Enter a valid " + label + " profile URL.", 422);
    }
    if (contact[key].length > 500 || url.protocol !== "https:" || url.username || url.password || url.port ||
      !hosts.some(host => url.hostname === host || url.hostname === "www." + host || url.hostname === "m." + host)) {
      return error("Enter an HTTPS link to a " + label + " profile.", 422);
    }
    contact[key] = url.href;
  }
  db().prepare(`
    INSERT INTO studio_contact (id, details) VALUES (1, ?)
    ON CONFLICT (id) DO UPDATE SET details = excluded.details
  `).run(JSON.stringify(contact));
  return Response.json({ ok: true });
}
