import { db } from "../../../../lib/db";
export async function GET(_request, { params }) {
  const { id } = await params;
  const row = db().prepare("SELECT image FROM media WHERE id = ?").get(id);
  if (!row) return new Response(null, { status: 404 });
  return new Response(row.image, { headers: {
    "Content-Type": "image/webp",
    "Content-Length": String(row.image.byteLength),
    "Cache-Control": "public, max-age=300",
  } });
}
