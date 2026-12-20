import { adminSession, checkOrigin, passwordMatches, signIn, signOut } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

export async function POST(request) {
  if (!checkOrigin(request)) return Response.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16) {
    return Response.json({ error: "Set an admin password of at least 16 characters in the environment configuration." }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (await adminSession()) return Response.json({ ok: true });
  const database = db();
  database.exec("CREATE TABLE IF NOT EXISTS admin_login_limits (bucket INTEGER PRIMARY KEY, attempts INTEGER NOT NULL)");
  const bucket = Math.floor(Date.now() / 600000);
  database.prepare("DELETE FROM admin_login_limits WHERE bucket < ?").run(bucket - 1);
  const limit = database.prepare(`
    INSERT INTO admin_login_limits (bucket, attempts) VALUES (?, 1)
    ON CONFLICT(bucket) DO UPDATE SET attempts = attempts + 1
    WHERE attempts < 10
    RETURNING attempts
  `).get(bucket);
  if (!limit) return Response.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  if (!passwordMatches(body?.password)) return Response.json({ error: "The password was incorrect." }, { status: 401 });
  database.prepare("DELETE FROM admin_login_limits WHERE bucket = ?").run(bucket);
  await signIn(request);
  return Response.json({ ok: true });
}

export async function DELETE(request) {
  if (!checkOrigin(request)) return Response.json({ error: "Request origin could not be verified." }, { status: 403 });
  await signOut();
  return Response.json({ ok: true });
}
