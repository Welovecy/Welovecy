import routes from "@data/bus_routes.json";
import { decodeTripUpdates } from "@/lib/gtfsrt";
import { cyClock } from "@/lib/busTimes";

/**
 * Live bus delays from the official GTFS-Realtime feed (Ministry of Transport, via the Cyprus National
 * Access Point). One small list for the whole island, cached at the edge for 30 seconds, so the feed is
 * read at most twice a minute however many people are looking. Rows: [stop, route number, scheduled
 * minute of the day in Cyprus, delay in seconds].
 */
const FEED = "http://20.19.98.194:8328/Api/api/gtfs-realtime";
const NAMES = routes as Record<string, string>;
export const dynamic = "force-dynamic";

let memo: { at: number; body: string } | null = null;

export async function GET() {
  const headers = { "Content-Type": "application/json", "Cache-Control": "public, max-age=15, s-maxage=30, stale-while-revalidate=30" };
  if (memo && Date.now() - memo.at < 25_000) return new Response(memo.body, { headers });
  try {
    const r = await fetch(FEED, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(`feed ${r.status}`);
    const { t, u } = decodeTripUpdates(new Uint8Array(await r.arrayBuffer()));
    // a feed older than 10 minutes is treated as off
    const fresh = t && Date.now() / 1000 - t < 600;
    const rows = fresh
      ? u.filter((x) => NAMES[x.route] && Math.abs(x.delay) < 3 * 3600).map((x) => [x.stop, NAMES[x.route], cyClock(new Date(x.sched * 1000)).mins, x.delay])
      : [];
    const body = JSON.stringify({ t: fresh ? t : 0, u: rows });
    memo = { at: Date.now(), body };
    return new Response(body, { headers });
  } catch {
    return new Response(JSON.stringify({ t: 0, u: [] }), { headers: { ...headers, "Cache-Control": "public, s-maxage=30" } });
  }
}
