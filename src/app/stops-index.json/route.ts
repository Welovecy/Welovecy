import { BUS } from "@/lib/data";
import { towards } from "@/lib/stopDir";
import type { StopEntry } from "@/lib/here";

export const dynamic = "force-static";

/** Every bus stop with its pin and which way its buses go. Loaded by "Near me" on Buses and by search, only when needed. */
export function GET() {
  const out: StopEntry[] = BUS.stops.map((s) => [s.i, Math.round(s.ll[0] * 1e5) / 1e5, Math.round(s.ll[1] * 1e5) / 1e5, s.n, towards(s.i)]);
  return Response.json(out, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
