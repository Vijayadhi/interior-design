export function checkOrigin(request) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || (fetchSite && fetchSite !== "same-origin")) return false;
  const configured = new URL(process.env.SITE_URL || "http://localhost:3000");
  if (origin === configured.origin) return true;
  if (process.env.NODE_ENV !== "development") return false;

  const url = new URL(request.url);
  const host = request.headers.get("host");
  return ["localhost", "127.0.0.1", "[::1]"].some(name => {
    const authority = name + (url.port ? ":" + url.port : "");
    return host === authority && origin === url.protocol + "//" + authority;
  });
}

export async function readBody(request, maxBytes) {
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, size);
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function readJson(request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return null;
  const bytes = await readBody(request, 16 * 1024);
  try {
    const body = bytes && JSON.parse(bytes.toString("utf8"));
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
