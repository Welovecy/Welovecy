import { put } from "@vercel/blob";
import { BIZ } from "@/lib/business";

/** One photo from the business form, already resized and re-saved as a JPEG in the browser. Stored privately. */
export const runtime = "nodejs";

const SID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 60 * 60e3;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 30;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many uploads. Please try again in an hour." }, { status: 429 });
  let form: FormData;
  try { form = await req.formData(); } catch { return Response.json({ error: "Bad upload." }, { status: 400 }); }
  const sid = String(form.get("sid") ?? "");
  const n = Number(form.get("n"));
  const file = form.get("file");
  if (!SID.test(sid) || !Number.isInteger(n) || n < 1 || n > BIZ.photos || !(file instanceof Blob)) return Response.json({ error: "Bad upload." }, { status: 400 });
  if (file.size > BIZ.bytes) return Response.json({ error: "That photo is too big." }, { status: 413 });
  const buf = new Uint8Array(await file.arrayBuffer());
  if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return Response.json({ error: "Please send a photo." }, { status: 415 });
  try {
    await put(`business/${sid}/${n}.jpg`, Buffer.from(buf), { access: "private", contentType: "image/jpeg", addRandomSuffix: false, allowOverwrite: true });
  } catch {
    return Response.json({ error: "Upload didn't go through. Please try again." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
