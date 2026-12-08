import { put } from "@vercel/blob";
import { track } from "@vercel/analytics/server";
import { readBusiness } from "@/lib/business";

/** A business owner's page request or update, saved privately. Nothing is published until it is approved. */
export const runtime = "nodejs";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 60 * 60e3;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many tries. Please try again in an hour." }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  // a field people can't see; bots fill it in
  if (b.fax) return Response.json({ ok: true });
  const r = readBusiness(b, new Date().toISOString());
  if ("error" in r) return Response.json({ error: r.error }, { status: 400 });
  try {
    await put(`business/${r.doc.sid}/submission.json`, JSON.stringify(r.doc, null, 1), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  } catch {
    return Response.json({ error: "That didn't go through. Please try again." }, { status: 502 });
  }
  try { await track("Business sent", { mode: r.doc.mode, featured: String(r.doc.featured) }); } catch {}
  return Response.json({ ok: true });
}
