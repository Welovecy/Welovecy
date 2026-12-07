import { get } from "@vercel/blob";
import sharp from "sharp";
import { CONTRIBUTORS } from "@/lib/contributors";

/**
 * Photos of approved Founding Contributors, served from the private store. Only submissions
 * named in data/contributors.json are served; anything else is a 404. Resized once, then cached.
 */
export const runtime = "nodejs";

const APPROVED = new Set(CONTRIBUTORS.flatMap((c) => [c.avatar, ...c.photos.map((p) => p.f)]));
const N = /^(avatar|\d{1,2})$/;
// A fixed set of widths, so a request with any other ?w= can't make us resize the same photo over and over.
const WIDTHS = [200, 256, 480, 800, 1080, 1600];
const snapWidth = (raw: number, fallback: number) => WIDTHS.find((x) => x >= (Number.isFinite(raw) && raw > 0 ? raw : fallback)) ?? 1600;

export async function GET(req: Request, { params }: { params: Promise<{ sid: string; n: string }> }) {
  const { sid, n } = await params;
  const path = `/api/cimg/${sid}/${n}`;
  if (!N.test(n) || !APPROVED.has(path)) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const raw = Number(url.searchParams.get("w"));
  const w = snapWidth(raw, n === "avatar" ? 256 : 1600);
  // any other width, or any extra query, is sent to the clean address, which the edge has already cached
  const clean = new URL(url.pathname, url.origin);
  if (url.searchParams.has("w")) clean.searchParams.set("w", String(w));
  if (clean.search !== url.search) return Response.redirect(clean.toString(), 308);
  const r = await get(`submissions/${sid}/${n}.jpg`, { access: "private" });
  if (!r?.stream) return new Response("Not found", { status: 404 });
  const out = await sharp(Buffer.from(await new Response(r.stream).arrayBuffer())).rotate().resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(out), { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
}
