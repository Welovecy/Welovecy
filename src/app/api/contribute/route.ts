import { put } from "@vercel/blob";
import { track } from "@vercel/analytics/server";
import { LIMITS, displayName } from "@/lib/contributorLimits";

/** The details from the contributor form, saved next to the photos in the private store. */
export const runtime = "nodejs";

const SID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 60 * 60e3;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many tries. Please try again in an hour." }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  // a field people can't see; bots fill it in
  if (b.website) return Response.json({ ok: true });
  const sid = String(b.sid ?? "");
  const name = clean(b.name, LIMITS.name), area = clean(b.area, LIMITS.area), bio = clean(b.bio, LIMITS.bio);
  const email = clean(b.email, LIMITS.email).toLowerCase();
  const ig = clean(b.ig, LIMITS.ig).replace(/^@/, "").replace(/[^\w.]/g, "");
  const photos = Array.isArray(b.photos) ? (b.photos as Record<string, unknown>[]).slice(0, LIMITS.photos).map((p, i) => ({
    n: i + 1, where: clean(p?.where, LIMITS.where), at: clean(p?.at, 60), cap: clean(p?.cap, LIMITS.cap),
  })) : [];
  const avatar = b.avatar === "own" ? "own" : Math.max(1, Math.min(photos.length, Number(b.avatar) || 1));
  const consent = b.consent === true;
  if (!SID.test(sid) || !name || !area || !EMAIL.test(email) || !photos.length || !consent) {
    return Response.json({ error: "Please fill in your name, area, email and at least one photo, and tick the box." }, { status: 400 });
  }
  const at = new Date().toISOString();
  const doc = { sid, at, name, display: displayName(name), area, bio, email, ig, avatar, photos, consent: { text: "own-photos-permission-v1", at } };
  try {
    await put(`submissions/${sid}/submission.json`, JSON.stringify(doc, null, 1), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  } catch {
    return Response.json({ error: "That didn't go through. Please try again." }, { status: 502 });
  }
  try { await track("Contribute sent", { photos: photos.length }); } catch {}
  return Response.json({ ok: true });
}
