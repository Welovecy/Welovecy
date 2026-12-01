/**
 * "Where am I?", worked out on the phone from our own records. The location is never sent anywhere:
 * the two index files are fetched once, and every calculation happens in the browser.
 */
import { km } from "./geo";
import type { LL } from "./types";

/** [lat, lng, name, kind, href, town index (-1 = none), area]. Kinds: p place page, b beach, s sight, m supermarket, h hotel. */
export type Mark = [number, number, string, "p" | "b" | "s" | "m" | "h", string, number, string];
export interface HereIndex { v: 1; towns: string[]; /** flat [lat, lng, townIndex, …] */ pts: number[]; marks: Mark[] }
/** [stop id, lat, lng, name, "Towards …"] */
export type StopEntry = [string, number, number, string, string];

let hereP: Promise<HereIndex> | null = null;
let stopsP: Promise<StopEntry[]> | null = null;
const get = <T,>(u: string) => fetch(u).then((r) => (r.ok ? (r.json() as Promise<T>) : Promise.reject(new Error(String(r.status)))));
export const loadHere = () => (hereP ??= get<HereIndex>("/here-index.json").catch((e) => { hereP = null; throw e; }));
export const loadStops = () => (stopsP ??= get<StopEntry[]>("/stops-index.json").catch((e) => { stopsP = null; throw e; }));

export interface Here {
  ll: LL;
  /** the town most nearby records belong to; "" when we have nothing close */
  town: string;
  /** true when the nearest record is a few km away: we're unsure, or outside the area we cover */
  far: boolean;
  /** a place people recognise within a short walk */
  mark?: { n: string; href: string; d: number; area: string };
  area?: string;
}

/** Which town, and what's close, for a point. */
export function whereIs(ll: LL, idx: HereIndex): Here {
  // town: nearby records vote, the closest counting most
  const votes = new Map<number, number>();
  let nearest = Infinity;
  for (let i = 0; i < idx.pts.length; i += 3) {
    const d = km(ll, [idx.pts[i], idx.pts[i + 1]]);
    if (d < nearest) nearest = d;
    if (d <= 1.5) votes.set(idx.pts[i + 2], (votes.get(idx.pts[i + 2]) ?? 0) + 1 / (d + 0.15));
  }
  let town = "", best = 0;
  for (const [t, v] of votes) if (v > best) { best = v; town = idx.towns[t]; }
  // the landmark: places, beaches and sights count from a little further than shops and hotels
  let mark: Here["mark"], ms = Infinity, area: string | undefined;
  for (const m of idx.marks) {
    const d = km(ll, [m[0], m[1]]);
    const reach = m[3] === "p" || m[3] === "b" || m[3] === "s" ? 0.6 : 0.3;
    if (d > reach) continue;
    const s = d - (m[3] === "p" ? 0.15 : m[3] === "b" || m[3] === "s" ? 0.08 : 0);
    if (s < ms) { ms = s; mark = { n: m[2], href: m[4], d, area: m[6] }; }
    if (!area || d < 1) area = m[6];
  }
  if (!town && nearest <= 6) {
    // countryside: name the closest town instead
    let td = Infinity;
    for (let i = 0; i < idx.pts.length; i += 3) {
      const d = km(ll, [idx.pts[i], idx.pts[i + 1]]);
      if (d < td) { td = d; town = idx.towns[idx.pts[i + 2]]; }
    }
  }
  return { ll, town, far: nearest > 4, mark, area: mark?.area ?? area };
}

export interface NearStop { id: string; n: string; ll: LL; d: number; to: string }
/** The closest stops, each side of the road on its own. Only stops with departures count. */
export function nearestStops(ll: LL, stops: StopEntry[], n = 3, within = 1.2): NearStop[] {
  return stops
    .filter((s) => s[4])
    .map((s) => ({ id: s[0], n: s[3], ll: [s[1], s[2]] as LL, d: km(ll, [s[1], s[2]]), to: s[4] }))
    .filter((s) => s.d <= within)
    .sort((a, b) => a.d - b.d)
    .slice(0, n);
}

/** Last place found, kept on this phone for half an hour so Buses can use it too. Never sent anywhere. */
const KEY = "wlc-here-v1";
export function saveHere(ll: LL) { try { sessionStorage.setItem(KEY, JSON.stringify({ ll, at: Date.now() })); } catch {} }
export function recentHere(): LL | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || "null") as { ll: LL; at: number } | null;
    return v && Date.now() - v.at < 30 * 60_000 ? v.ll : null;
  } catch { return null; }
}

/** Ask the phone where it is. Resolves null when refused or unavailable. */
export function locate(): Promise<LL | null> {
  return new Promise((res) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition((p) => res([p.coords.latitude, p.coords.longitude]), () => res(null), { timeout: 10000, maximumAge: 120000, enableHighAccuracy: true });
  });
}
