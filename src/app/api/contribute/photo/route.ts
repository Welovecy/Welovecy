import { put } from "@vercel/blob";
import { LIMITS } from "@/lib/contributorLimits";

/**
 * One photo from the contributor form. The browser has already resized it and re-saved it as a JPEG,
 * which drops the camera's location data. Stored privately: nothing is public until we approve it.
 */
export const runtime = "nodejs";

const SID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// 40 photos an hour per visitor is plenty for one profile (10 photos and a face, with retries).
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 60 * 60e3;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 40;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many uploads. Please try again in an hour." }, { status: 429 });
  let form: FormData;
  try { form = await req.formData(); } catch { return Response.json({ error: "Bad upload." }, { status: 400 }); }
  const sid = String(form.get("sid") ?? "");
  const n = Number(form.get("n"));
  const file = form.get("file");
  if (!SID.test(sid) || !Number.isInteger(n) || n < 0 || n > LIMITS.photos || !(file instanceof Blob)) {
    return Response.json({ error: "Bad upload." }, { status: 400 });
  }
  if (file.size > LIMITS.bytes) return Response.json({ error: "That photo is too big." }, { status: 413 });
  const buf = new Uint8Array(await file.arrayBuffer());
  // JPEG only: starts with FF D8 FF
  if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return Response.json({ error: "Please send a photo." }, { status: 415 });
  try {
    await put(`submissions/${sid}/${n === 0 ? "avatar" : n}.jpg`, Buffer.from(buf), { access: "private", contentType: "image/jpeg", addRandomSuffix: false, allowOverwrite: true });
  } catch {
    return Response.json({ error: "Upload didn't go through. Please try again." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
