import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db } from "./db";

const derive = promisify(scrypt);
const regularSeconds = 12 * 60 * 60;
const recoverySeconds = 15 * 60;
const limitsWindow = 5 * 60 * 1000;
const emptySalt = Buffer.alloc(16);
const emptyHash = Buffer.alloc(32);

export const minPasswordLength = 16;
export const maxPasswordLength = 256;
export const masterPassword = () => process.env.ADMIN_MASTER_PASSWORD || process.env.ADMIN_PASSWORD;
const digest = value => createHash("sha256").update(value).digest();
const equal = (left, right) => timingSafeEqual(digest(left), digest(right));
const usable = value => typeof value === "string" && value.length > 0 && value.length <= maxPasswordLength;
const secure = () => new URL(process.env.SITE_URL || "http://localhost:3000").protocol === "https:";
const cookieName = () => secure() ? "__Host-stillform_admin" : "stillform_admin";

async function passwordHash(password, salt) {
  return derive(password, salt, 32, { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 });
}

async function matchesRegular(password, verifier) {
  const [salt, hash] = verifier?.split(":").map(part => Buffer.from(part, "hex")) || [emptySalt, emptyHash];
  const calculated = await passwordHash(password, salt);
  return timingSafeEqual(calculated, hash) && Boolean(verifier);
}

function storedPassword(database = db()) {
  return database.prepare("SELECT verifier FROM admin_password WHERE id = 1").get()?.verifier ?? null;
}

export function takeAttempt(action) {
  const bucket = Math.floor(Date.now() / limitsWindow);
  const database = db();
  database.prepare("DELETE FROM request_limits WHERE bucket < ?").run(bucket - 1);
  return Boolean(database.prepare(`
    INSERT INTO request_limits (action, bucket, attempts) VALUES (?, ?, 1)
    ON CONFLICT (action, bucket) DO UPDATE SET attempts = attempts + 1
      WHERE attempts < 10
    RETURNING attempts
  `).get(action, bucket));
}

export async function adminSession() {
  const value = (await cookies()).get(cookieName())?.value;
  if (!value || !/^[a-f0-9]{64}$/.test(value)) return null;
  return db().prepare("SELECT digest, recovery FROM admin_sessions WHERE digest = ? AND expires > ?")
    .get(digest(value).toString("hex"), Date.now()) || null;
}

function newSession(recovery) {
  const token = randomBytes(32).toString("hex");
  const maxAge = recovery ? recoverySeconds : regularSeconds;
  return { token, digest: digest(token).toString("hex"), maxAge, expires: Date.now() + maxAge * 1000 };
}

function setSession(jar, session) {
  jar.set(cookieName(), session.token, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: session.maxAge, secure: secure(),
  });
}

export async function signIn(password) {
  if (!usable(password)) return false;
  const master = masterPassword();
  if (!master || master.length < minPasswordLength) return false;
  const verifier = storedPassword();
  const recovery = equal(password, master);
  const regular = await matchesRegular(password, verifier);
  if (!recovery && !regular) return false;

  const jar = await cookies();
  const session = newSession(recovery);
  const database = db();
  database.prepare("DELETE FROM admin_sessions WHERE expires <= ?").run(Date.now());
  const result = database.prepare(`
    INSERT INTO admin_sessions (digest, expires, recovery)
    SELECT ?, ?, ? WHERE ? = 1 OR (SELECT verifier FROM admin_password WHERE id = 1) IS ?
  `).run(session.digest, session.expires, Number(recovery), Number(recovery), verifier);
  if (!result.changes) return false;
  db().prepare("DELETE FROM request_limits WHERE action = ?").run("sign-in");
  setSession(jar, session);
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const session = await adminSession();
  if (session) db().prepare("DELETE FROM admin_sessions WHERE digest = ?").run(session.digest);
  jar.delete(cookieName());
}

export async function changePassword(session, body) {
  const { currentPassword, newPassword, confirmPassword } = body || {};
  if (!usable(newPassword) || newPassword.length < minPasswordLength || newPassword.includes("\0")) {
    return { error: "Choose a password between 16 and 256 characters.", status: 422 };
  }
  if (newPassword !== confirmPassword) return { error: "The new passwords must match.", status: 422 };
  const master = masterPassword();
  if (!master || equal(newPassword, master) || currentPassword === newPassword) {
    return { error: "Choose a different password.", status: 422 };
  }
  if (!session.recovery && !usable(currentPassword)) return { error: "Enter your current password.", status: 422 };
  if (!takeAttempt("change-password")) return { error: "Too many attempts. Try again in a few minutes.", status: 429 };
  const verifier = storedPassword();
  if (!session.recovery && !(await matchesRegular(currentPassword, verifier))) {
    return { error: "The current password is incorrect.", status: 401 };
  }
  const salt = randomBytes(16);
  const hash = await passwordHash(newPassword, salt);
  const jar = await cookies();
  const next = newSession(false);
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try {
    const active = database.prepare("SELECT 1 FROM admin_sessions WHERE digest = ? AND expires > ?")
      .get(session.digest, Date.now());
    if (!active || storedPassword(database) !== verifier) {
      database.exec("ROLLBACK");
      return { error: "Your session changed. Sign in again.", status: 409 };
    }
    database.prepare(`
      INSERT INTO admin_password (id, verifier) VALUES (1, ?)
      ON CONFLICT (id) DO UPDATE SET verifier = excluded.verifier
    `).run(salt.toString("hex") + ":" + hash.toString("hex"));
    database.exec("DELETE FROM admin_sessions");
    database.prepare("INSERT INTO admin_sessions (digest, expires, recovery) VALUES (?, ?, 0)").run(next.digest, next.expires);
    database.prepare("DELETE FROM request_limits WHERE action = ?").run("change-password");
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
  setSession(jar, next);
  return null;
}
