// TEMPORARY: checks whether Vercel can reach the official GTFS-RT feed. Remove after the test.
export const dynamic = "force-dynamic";
const FEED = "http://20.19.98.194:8328/Api/api/gtfs-realtime";

function* fields(b: Uint8Array, s = 0, e = b.length): Generator<[number, number, any]> {
  let i = s;
  const varint = () => { let r = 0, m = 1, x; do { x = b[i++]; r += (x & 127) * m; m *= 128; } while (x & 128); return r; };
  while (i < e) {
    const k = varint(), f = Math.floor(k / 8), w = k & 7;
    if (w === 0) yield [f, w, varint()];
    else if (w === 2) { const n = varint(); yield [f, w, [i, i + n]]; i += n; }
    else if (w === 1) { i += 8; yield [f, w, null]; }
    else if (w === 5) { i += 4; yield [f, w, null]; }
    else break;
  }
}
const int32 = (v: number) => (v > 2 ** 31 ? v - 2 ** 32 : v > 2 ** 63 ? v - 2 ** 64 : v);

export async function GET() {
  const t0 = Date.now();
  try {
    const r = await fetch(FEED, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const b = new Uint8Array(await r.arrayBuffer());
    const ms = Date.now() - t0;
    let ts = 0, entities = 0, trips = 0, vehicles = 0, withDelay = 0;
    const delays: number[] = [], routes = new Set<string>(), sample: any[] = [];
    const dec = new TextDecoder();
    for (const [f, w, v] of fields(b)) {
      if (f === 1 && w === 2) for (const [hf, , hv] of fields(b, v[0], v[1])) if (hf === 3) ts = hv;
      if (f === 2 && w === 2) {
        entities++;
        for (const [ef, ew, ev] of fields(b, v[0], v[1])) {
          if (ef === 4) vehicles++;
          if (ef === 3 && ew === 2) {
            trips++;
            let trip = "", route = "", stops = 0, d: number | null = null, stop = "";
            for (const [tf, tw, tv] of fields(b, ev[0], ev[1])) {
              if (tf === 1 && tw === 2) for (const [df, , dv] of fields(b, tv[0], tv[1])) { if (df === 1) trip = dec.decode(b.slice(dv[0], dv[1])); if (df === 5) route = dec.decode(b.slice(dv[0], dv[1])); }
              if (tf === 2 && tw === 2) {
                stops++;
                if (d === null) for (const [sf, sw, sv] of fields(b, tv[0], tv[1])) {
                  if ((sf === 2 || sf === 3) && sw === 2) for (const [xf, , xv] of fields(b, sv[0], sv[1])) if (xf === 1) d = int32(xv);
                  if (sf === 4 && sw === 2) stop = dec.decode(b.slice(sv[0], sv[1]));
                }
              }
            }
            if (route) routes.add(route);
            if (d !== null) { withDelay++; delays.push(d); }
            if (sample.length < 5) sample.push({ trip, route, stop, stops, delaySec: d });
          }
        }
      }
    }
    delays.sort((a, c) => a - c);
    const out = { ok: r.ok, status: r.status, bytes: b.length, ms, region: process.env.VERCEL_REGION, feedAgeSec: ts ? Math.round(Date.now() / 1000 - ts) : null,
      entities, trips, vehicles, withDelay, routes: routes.size, medianDelaySec: delays[Math.floor(delays.length / 2)] ?? null, sample };
    console.log("bus-rt-test", JSON.stringify(out));
    return Response.json(out);
  } catch (e) {
    const out = { ok: false, error: String(e), ms: Date.now() - t0, region: process.env.VERCEL_REGION };
    console.log("bus-rt-test", JSON.stringify(out));
    return Response.json(out, { status: 502 });
  }
}
