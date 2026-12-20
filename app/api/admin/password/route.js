import { adminSession, changePassword } from "../../../../lib/auth";
import { checkOrigin, readJson } from "../../../../lib/requests";

export async function PATCH(request) {
  const session = checkOrigin(request) && await adminSession();
  if (!session) return Response.json({ error: "Sign in to change the password." }, { status: 403 });
  const result = await changePassword(session, await readJson(request));
  if (result) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ ok: true });
}
