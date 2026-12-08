import "server-only";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import type { StopTimes } from "./busTimes";

/**
 * Which way a stop's buses go, in plain words: the two final stops that most departures here head for.
 * "Towards Ag. Theklas - Waterpark and Konnos Beach". Read once from the official timetable file at build.
 */
type Row = [string, string, string, string, Record<string, string>, number?];
type Doc = { d0: string; svc: Record<string, string>; stops: Record<string, Row[]>; ends?: Record<string, string[]> };
let cache: Map<string, string[]> | null = null;
let doc: Doc | null = null;
function read(): Doc {
  if (!doc) {
    try { doc = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(process.cwd(), "data/bus_times.json.gz"))).toString()) as Doc; }
    catch { doc = { d0: "1970-01-01", svc: {}, stops: {} }; }
  }
  return doc;
}

/** One stop's timetable in the same shape as public/data/bus/<stop>.json, for server code (Aphrodite). */
export function stopTimes(id: string): StopTimes | null {
  const d = read();
  const r = d.stops[id], e = d.ends?.[id];
  if (!r && !e) return null;
  return { d0: d.d0, svc: d.svc, r: (r ?? []) as StopTimes["r"], ...(e ? { e } : {}) };
}

function load(): Map<string, string[]> {
  if (cache) return cache;
  cache = new Map();
  try {
    for (const [stop, rows] of Object.entries(read().stops)) {
      const count = new Map<string, number>();
      for (const [, to, , , svcs] of rows) {
        // departures on the busiest service day stand in for "how often"
        const n = Math.max(0, ...Object.values(svcs).map((s) => s.split(" ").length));
        count.set(to, (count.get(to) ?? 0) + n);
      }
      cache.set(stop, [...count.entries()].sort((a, b) => b[1] - a[1]).map(([to]) => to));
    }
  } catch {}
  return cache;
}

/** The final stops this stop's buses head for, busiest first. */
export function headsFor(stopId: string): string[] {
  return load().get(stopId) ?? [];
}

/** "Towards A and B", or "" when the timetable has no departures here. */
export function towards(stopId: string, max = 2): string {
  const h = headsFor(stopId).slice(0, max);
  return !h.length ? "" : `Towards ${h.length > 1 ? `${h.slice(0, -1).join(", ")} and ${h.at(-1)}` : h[0]}`;
}

/**
 * Which routes call where, without any times: enough to tell on the phone whether one stop has a direct
 * bus to another before any timetable file is fetched. k = "route|final stop"; s[stop] = [k index, position
 * along the trip, …]; e[stop] = k indexes of trips that end there.
 */
export function reachIndex(): { k: string[]; s: Record<string, number[]>; e: Record<string, number[]> } {
  const d = read(), k: string[] = [], ki = new Map<string, number>();
  const key = (x: string) => { if (!ki.has(x)) { ki.set(x, k.length); k.push(x); } return ki.get(x)!; };
  const s: Record<string, number[]> = {}, e: Record<string, number[]> = {};
  for (const [stop, rows] of Object.entries(d.stops)) {
    const out: number[] = [];
    for (const [route, to, , , , pos] of rows) if (pos !== undefined) out.push(key(`${route}|${to}`), pos);
    if (out.length) s[stop] = out;
  }
  for (const [stop, ends] of Object.entries(d.ends ?? {})) e[stop] = ends.map(key);
  return { k, s, e };
}
