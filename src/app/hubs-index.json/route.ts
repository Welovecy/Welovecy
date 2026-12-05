import { BUS } from "@/lib/data";
import { stopTimes } from "@/lib/stopDir";
import { isIntercity, townOf, type Hub } from "@/lib/journey";

export const dynamic = "force-static";

/**
 * Every stop where an intercity bus calls, with the towns it goes to from there and how long the timetable gives
 * to the last timed stop in that town. Loaded by "Going to another town?" on Buses, only when asked.
 */
export function GET() {
  const times = new Map(BUS.stops.map((s) => [s.i, stopTimes(s.i)]));
  // the last timed stop of each "route|last stop", by its place along the trip
  const tail = new Map<string, { pos: number; t: Record<string, string> }>();
  for (const st of times.values()) for (const r of st?.r ?? []) {
    if (!isIntercity(r[2]) || r[5] === undefined) continue;
    const k = `${r[0]}|${r[1]}`, cur = tail.get(k);
    if (!cur || r[5] > cur.pos) tail.set(k, { pos: r[5], t: r[4] });
  }
  const out: Hub[] = [];
  for (const s of BUS.stops) {
    const towns: Hub[4] = {};
    for (const r of times.get(s.i)?.r ?? []) {
      const town = isIntercity(r[2]) ? townOf(r[1]) : undefined;
      if (!town) continue;
      const k = `${r[0]}|${r[1]}`, end = tail.get(k);
      let ride: number | null = null;
      for (const [svc, list] of Object.entries(r[4])) {
        const a = list.split(" "), b = end?.t[svc]?.split(" ");
        if (b && a.length === b.length && Number(b[0]) > Number(a[0])) { ride = Number(b[0]) - Number(a[0]); break; }
      }
      (towns[town] ??= {})[k] = ride;
    }
    if (Object.keys(towns).length) out.push([s.i, Math.round(s.ll[0] * 1e5) / 1e5, Math.round(s.ll[1] * 1e5) / 1e5, s.n, towns]);
  }
  return Response.json(out, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
