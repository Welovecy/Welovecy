import { get, list } from "@vercel/blob";

/**
 * Submissions waiting for review, for the team only. It answers only on our *.vercel.app addresses,
 * which Vercel keeps behind team sign-in (deployment protection); on welovecy.com it is a 404.
 * ?file=submissions/<sid>/<n>.jpg returns one photo, base64 in JSON when &b64=1.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OK_HOST = /\.vercel\.app$/i;
const FILE = /^submissions\/[0-9a-f-]{36}\/(avatar|\d{1,2})\.jpg$/;

export async function GET(req: Request) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0];
  if (!OK_HOST.test(host)) return new Response("Not found", { status: 404 });
  const u = new URL(req.url);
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
    const page = await list({ prefix: "submissions/", cursor, limit: 1000 });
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
