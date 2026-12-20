import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";

const cookieName = "stillform_session";
const sessionSeconds = 60 * 60 * 12;
const digest = value => createHash("sha256").update(value).digest("hex");

export function passwordMatches(value) {
  const password = process.env.ADMIN_PASSWORD;
  return Boolean(password && password.length >= 16 && typeof value === "string"
    && timingSafeEqual(Buffer.from(digest(value), "hex"), Buffer.from(digest(password), "hex")));
}

export async function adminSession() {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value || !/^[a-f0-9]{64}$/.test(value)) return false;
  return Boolean(db().prepare("SELECT 1 FROM sessions WHERE digest = ? AND expires > ?").get(digest(value), Date.now()));
}

export async function signIn(request) {
  const value = randomBytes(32).toString("hex");
  const database = db();
  database.prepare("DELETE FROM sessions WHERE expires <= ?").run(Date.now());
  database.prepare("INSERT INTO sessions (digest, expires) VALUES (?, ?)").run(digest(value), Date.now() + sessionSeconds * 1000);
  (await cookies()).set(cookieName, value, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: sessionSeconds,
    secure: new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https",
  });
}

export async function signOut() {
  const jar = await cookies();
  const value = jar.get(cookieName)?.value;
  if (value) db().prepare("DELETE FROM sessions WHERE digest = ?").run(digest(value));
  jar.delete(cookieName);
}

export function checkOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = [new URL(request.url).origin, process.env.SITE_URL];
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.slice(0, -1);
  if (host) allowed.push(protocol + "://" + host);
  return allowed.includes(origin);
}
