import { put } from "@vercel/blob";
import { randomUUID } from "crypto";
import { readSuggestion } from "@/lib/quizSuggest";

/** A suggested quiz question, saved privately for review. Nothing is published until it is checked and approved. */
export const runtime = "nodejs";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), win = 60 * 60e3;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 8;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "That's a lot of questions. Please try again in an hour." }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  // a field people can't see; bots fill it in
  if (b.fax) return Response.json({ ok: true });
  const r = readSuggestion(b, new Date().toISOString(), randomUUID());
  if ("error" in r) return Response.json({ error: r.error }, { status: 400 });
  try {
    await put(`quiz/${r.doc.sid}/submission.json`, JSON.stringify(r.doc, null, 1), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  } catch {
    return Response.json({ error: "That didn't go through. Please try again." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
