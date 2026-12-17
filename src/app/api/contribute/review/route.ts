import { get, list } from "@vercel/blob";
import sharp from "sharp";
import { LIMITS } from "@/lib/contributorLimits";

/**
 * Submissions waiting for review, for the team only. It answers only on our *.vercel.app addresses,
 * which Vercel keeps behind team sign-in (deployment protection); on welovecy.com it is a 404.
 * ?file=submissions/<sid>/<n>.jpg returns one photo, base64 in JSON when &b64=1.
 * ?kind=quiz lists the quiz questions visitors suggested from /quiz/suggest (stored under quiz/).
 * ?kind=business lists what business owners sent from /list-your-business (stored under business/); &sheet=<sid> works there too.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OK_HOST = /\.vercel\.app$/i;
const FILE = /^(submissions|business)\/[0-9a-f-]{36}\/(avatar|\d{1,2})\.jpg$/;

export async function GET(req: Request) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0];
  if (!OK_HOST.test(host)) return new Response("Not found", { status: 404 });
  const u = new URL(req.url);
  const kind = u.searchParams.get("kind");
  const root = kind === "business" ? "business" : kind === "quiz" ? "quiz" : "submissions";
  // one contact sheet of a submission's photos, numbered, small enough to look at; plus each photo's size
  const sheet = u.searchParams.get("sheet");
  if (sheet) {
    if (!/^[0-9a-f-]{36}$/.test(sheet)) return new Response("Bad id", { status: 400 });
    const names = ["avatar", ...Array.from({ length: LIMITS.photos }, (_, i) => String(i + 1))];
    const cell = 240, cols = 4;
    const tiles: { name: string; buf: Buffer; w: number; h: number }[] = [];
    for (const name of names) {
      const r = await get(`${root}/${sheet}/${name}.jpg`, { access: "private" }).catch(() => null);
      if (!r?.stream) continue;
      const raw = Buffer.from(await new Response(r.stream).arrayBuffer());
      const meta = await sharp(raw).rotate().metadata();
      const label = Buffer.from(`<svg width="${cell}" height="${cell}"><rect x="0" y="0" width="64" height="30" fill="#000" opacity="0.7"/><text x="8" y="22" font-size="20" font-family="sans-serif" fill="#fff">${name === "avatar" ? "face" : name}</text></svg>`);
      const buf = await sharp(raw).rotate().resize(cell, cell, { fit: "cover" }).composite([{ input: label }]).jpeg({ quality: 70 }).toBuffer();
      tiles.push({ name, buf, w: meta.autoOrient?.width ?? meta.width ?? 0, h: meta.autoOrient?.height ?? meta.height ?? 0 });
    }
    const rows = Math.ceil(tiles.length / cols);
    const img = await sharp({ create: { width: cols * cell, height: rows * cell, channels: 3, background: "#ffffff" } })
      .composite(tiles.map((t, i) => ({ input: t.buf, left: (i % cols) * cell, top: Math.floor(i / cols) * cell }))).jpeg({ quality: 70 }).toBuffer();
    return Response.json({ sizes: tiles.map(({ name, w, h }) => ({ name, w, h })), b64: img.toString("base64") }, { headers: { "cache-control": "private, no-store" } });
  }
  const file = u.searchParams.get("file");
  if (file) {
    if (!FILE.test(file)) return new Response("Bad file", { status: 400 });
    const r = await get(file, { access: "private" });
    if (!r || !r.stream) return new Response("Not found", { status: 404 });
    const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
    if (u.searchParams.get("b64")) return Response.json({ file, b64: buf.toString("base64") });
    return new Response(buf, { headers: { "content-type": "image/jpeg", "cache-control": "private, no-store" } });
  }
  const out: unknown[] = [];
  let cursor: string | undefined;
  const all: { pathname: string; size: number }[] = [];
  do {
    const page = await list({ prefix: `${root}/`, cursor, limit: 1000 });
    all.push(...page.blobs.map((b) => ({ pathname: b.pathname, size: b.size })));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  for (const b of all.filter((x) => x.pathname.endsWith("/submission.json"))) {
    const r = await get(b.pathname, { access: "private", useCache: false });
    if (!r?.stream) continue;
    try {
      const doc = JSON.parse(await new Response(r.stream).text());
      const dir = b.pathname.replace(/submission\.json$/, "");
      doc.files = all.filter((x) => x.pathname.startsWith(dir) && x.pathname.endsWith(".jpg")).map((x) => x.pathname);
      out.push(doc);
    } catch {}
  }
  return Response.json({ count: out.length, submissions: out }, { headers: { "cache-control": "private, no-store" } });
}
