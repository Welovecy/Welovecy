import { BUS } from "@/lib/data";

export const dynamic = "force-static";
/** Official Greek stop names for the Greek "stops near me": by stop id, and by English name (for where a bus is going). Only names that differ. */
export function GET() {
  const id: Record<string, string> = {}, name: Record<string, string> = {};
  for (const s of BUS.stops) if (s.g && s.g !== s.n) { id[s.i] = s.g; name[s.n] = s.g; }
  return Response.json({ id, name }, { headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } });
}
