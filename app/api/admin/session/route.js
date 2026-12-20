import { adminSession, masterPassword, minPasswordLength, signIn, signOut, takeAttempt } from "../../../../lib/auth";
import { checkOrigin, readJson } from "../../../../lib/requests";

const error = (message, status) => Response.json({ error: message }, { status });

export async function POST(request) {
  if (!checkOrigin(request)) return error("Request origin could not be verified.", 403);
  if (!masterPassword() || masterPassword().length < minPasswordLength) return error("Sign-in is unavailable.", 503);
  if (await adminSession()) return Response.json({ ok: true });
  const body = await readJson(request);
  if (!body) return error("Invalid sign-in request.", 400);
  if (!takeAttempt("sign-in")) return error("Too many attempts. Try again in a few minutes.", 429);
  if (!(await signIn(body.password))) return error("The password was incorrect.", 401);
  return Response.json({ ok: true });
}

export async function DELETE(request) {
  if (!checkOrigin(request)) return error("Request origin could not be verified.", 403);
  await signOut();
  return Response.json({ ok: true });
}
