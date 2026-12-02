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

export async function GET(req: Request, { params }: { params: Promise<{ sid: string; n: string }> }) {
  const { sid, n } = await params;
  const path = `/api/cimg/${sid}/${n}`;
  if (!N.test(n) || !APPROVED.has(path)) return new Response("Not found", { status: 404 });
  const r = await get(`submissions/${sid}/${n}.jpg`, { access: "private" });
  if (!r?.stream) return new Response("Not found", { status: 404 });
  const w = Math.min(1600, Math.max(64, Number(new URL(req.url).searchParams.get("w")) || (n === "avatar" ? 256 : 1600)));
  const out = await sharp(Buffer.from(await new Response(r.stream).arrayBuffer())).rotate().resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(out), { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
}
