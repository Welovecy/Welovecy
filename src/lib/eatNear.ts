import { WALK_MAX_KM, driveMinutes, km, walkMinutes } from "./geo";
import type { LL } from "./types";

/** One place to eat or drink: lat, lng, name, what it is, listing id, area id, group, cuisine, 1 when on a municipal winter list. */
export type EatPlace = [number, number, string, string, string, string, "eat" | "cafe" | "out", string?, 1?];
export interface EatNearDoc { day: string; eat: EatPlace[]; /** listing id to its offer line, set by the restaurant */ offers?: Record<string, string> }
export type EatFilter = "all" | "eat" | "cafe" | "out" | "offers";
export interface EatRow { id: string; n: string; what: string; far: string; km: number; area: string; winter: boolean; offer?: string }

/** Rough box around the island, so a phone abroad is told so and not shown a 3,000 km drive. */
export const inCyprus = (ll: LL) => ll[0] > 34.4 && ll[0] < 35.8 && ll[1] > 32.1 && ll[1] < 34.7;

/** "6 min walk" up to the walking limit, then "12 min drive". Both are estimates from distance, and the page says so once. */
export function farText(d: number): string {
  return d <= WALK_MAX_KM ? `${Math.max(1, walkMinutes(d))} min walk` : `${Math.max(1, driveMinutes(d))} min drive`;
}

/** The nearest places to a point, nearest first. Nothing here says a place is open: we do not know. */
export function nearestEat(ll: LL, list: EatPlace[], filter: EatFilter = "all", n = 30, offers: Record<string, string> = {}): EatRow[] {
  return list
    .filter((p) => filter === "all" || (filter === "offers" ? !!offers[p[4]] : p[6] === filter))
    .map((p) => ({ p, d: km(ll, [p[0], p[1]]) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map(({ p, d }) => ({ id: p[4], n: p[2], what: [p[3], p[7]].filter(Boolean).join(" · "), far: farText(d), km: d, area: p[5], winter: p[8] === 1, ...(offers[p[4]] ? { offer: offers[p[4]] } : {}) }));
}

/** The area most of the nearest places are in, for the "Everything in …" link. */
export function areaOf(rows: EatRow[]): string | null {
  const c = new Map<string, number>();
  for (const r of rows.slice(0, 10)) c.set(r.area, (c.get(r.area) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
