import { del, get, put } from "@vercel/blob";

/** Preview-only check that private uploads can be written, read back and removed. Removed before going live. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.VERCEL_ENV !== "preview") return new Response("Not found", { status: 404 });
  const path = `selftest/${Date.now()}.json`;
  const steps: Record<string, unknown> = {};
  try {
    const r = await put(path, JSON.stringify({ ok: 1 }), { access: "private", contentType: "application/json", addRandomSuffix: false });
    steps.put = r.pathname;
    const g = await get(path, { access: "private", useCache: false });
    steps.get = g?.stream ? await new Response(g.stream).text() : null;
    await del(r.url);
    steps.del = true;
  } catch (e) { steps.error = String(e); }
  return Response.json(steps);
}
