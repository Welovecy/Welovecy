import { km } from "@/lib/geo";
import type { LL } from "@/lib/types";
import { DEFAULT_CHOICE, TOWNS, eligible, type PlanPlace, type Season } from "./planner";

/** A day is never more than three places. */
export const DAY_MAX = 3;
/** Places further than this from the first stop belong to another day (straight line). */
const NEAR_KM = 30;

/** The main town nearest a place: the name a day link starts from, never a position. */
export const townNear = (ll: LL) => TOWNS.map((x) => [km(ll, x.ll), x.n] as const).sort((a, b) => a[0] - b[0])[0][1];

/**
 * One day out of the places someone saved: only those the planner would offer today (same rules, so nothing closed today or out of season),
 * starting nearest to where they are staying (or with the one saved last), then up to two more close by, a different kind of place first.
 */
export function dayFromSaved(pool: PlanPlace[], hrefs: string[], s: Season, from?: LL): { ids: string[]; town: string } | null {
  const seen = new Set<string>();
  const ok = hrefs.map((h) => pool.find((p) => p.h === h)).filter((p): p is PlanPlace => !!p && !seen.has(p.i) && !!seen.add(p.i) && eligible(p, DEFAULT_CHOICE, s));
  if (!ok.length) return null;
  const first = from ? [...ok].sort((a, b) => km(from, a.ll) - km(from, b.ll))[0] : ok[0];
  const stops = [first];
  while (stops.length < DAY_MAX) {
    const at = stops[stops.length - 1];
    const next = ok.filter((p) => !stops.includes(p) && km(first.ll, p.ll) <= NEAR_KM)
      .sort((a, b) => Number(stops.some((q) => q.g === a.g)) - Number(stops.some((q) => q.g === b.g)) || km(at.ll, a.ll) - km(at.ll, b.ll))[0];
    if (!next) break;
    stops.push(next);
  }
  return { ids: stops.map((p) => p.i), town: townNear(first.ll) };
}

/** The link that opens a day of one's own in the planner. */
export const myDayHref = (ids: string[], town?: string) => `/today?p=${ids.slice(0, DAY_MAX).join(",")}${town ? `&f=${encodeURIComponent(town)}` : ""}&mine=1`;
