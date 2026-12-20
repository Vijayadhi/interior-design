import { adminSession } from "../../../../lib/auth";
import { checkOrigin, readJson } from "../../../../lib/requests";
import { db } from "../../../../lib/db";

export async function PUT(request) {
  if (!checkOrigin(request) || !(await adminSession())) return Response.json({error:"Sign in to edit studio figures."},{status:403});
  const body = await readJson(request);
  const database = db();
  const save = database.prepare("INSERT INTO studio_figures(id,figures) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET figures=excluded.figures");
  if (body?.reference === true) {
    database.prepare("DELETE FROM studio_figures WHERE id=1").run();
  } else if (body?.automatic === true) {
    save.run(JSON.stringify("automatic"));
  } else {
    const rows = body?.figures;
    if (!Array.isArray(rows) || (rows.length < 3 || rows.length > 4) || rows.some(row => typeof row?.label !== "string" || !row.label.trim() || row.label.length > 55 || !Number.isInteger(row.value) || row.value < 0 || row.value > 999999 || (row.suffix !== undefined && (typeof row.suffix !== "string" || row.suffix.length > 8)))) {
      return Response.json({error:"Enter labels and whole numbers from 0 to 999999."},{status:422});
    }
    save.run(JSON.stringify(rows.map(({label,value,suffix})=>({label:label.trim(),value,suffix:suffix?.trim() || ""}))));
  }
  return Response.json({ok:true});
}
