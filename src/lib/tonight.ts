/**
 * "What shall we do tonight?": the evening side of the day planner. Pure and browser-safe, worked out on the phone.
 *
 * Honesty rules: we hold opening hours for almost no restaurant, so a place to eat is never called open; every one
 * says "Check it's open". Walks, drives and taxi fares are estimates and say so. In Protaras and Ayia Napa, which
 * mostly close for the winter, the card says that first.
 */
import { driveMinutes, km, taxiRange, walkMinutes, WALK_MAX_KM } from "@/lib/geo";
import type { PlanPlace } from "@/lib/planner";
import type { LL } from "@/lib/types";

/** [lat, lng, name, venue type, listing id] for every eating and drinking place with an exact pin. */
export type EatSpot = [number, number, string, string, string];
export interface TonightEvent { id: string; name: string; town: string; district: string; time?: string }
export interface TonightDoc { day: string; events: TonightEvent[]; eat: EatSpot[] }

export const VT_LABEL: Record<string, string> = { restaurant: "Restaurant", taverna: "Taverna", snack: "Snack bar", bar: "Bar", pub: "Pub", beachbar: "Beach bar" };
const DINNER = new Set(["restaurant", "taverna"]);
const DRINK = new Set(["bar", "pub", "beachbar"]);

/** Evening runs from four in the afternoon until the small hours, Cyprus time. */
export const isEvening = (mins: number) => mins >= 16 * 60 || mins < 3 * 60;

export interface EatPick { id: string; n: string; kind: string; km: number; walk?: number; drive?: number; taxi?: [number, number] }
export interface EatNear { walkable: boolean; eat: EatPick[]; drink: EatPick[] }

/**
 * Places to eat for tonight: the nearest within a walk, and a bar or pub for afterwards. With nothing in walking
 * distance, the three nearest by car, each with its drive and a taxi range.
 */
export function eatNear(spots: EatSpot[], from: LL): EatNear {
  const near = spots.map((s) => ({ s, d: km(from, [s[0], s[1]]) })).filter((x) => x.d <= 15).sort((a, b) => a.d - b.d);
  const pick = (x: { s: EatSpot; d: number }, walk: boolean): EatPick =>
    ({ id: x.s[4], n: x.s[2], kind: VT_LABEL[x.s[3]] ?? "Place to eat", km: x.d, ...(walk ? { walk: walkMinutes(x.d) } : { drive: driveMinutes(x.d), taxi: taxiRange(x.d) }) });
  const dinner = near.filter((x) => DINNER.has(x.s[3]));
  const close = dinner.filter((x) => x.d <= WALK_MAX_KM);
  if (close.length) {
    return { walkable: true, eat: close.slice(0, 4).map((x) => pick(x, true)), drink: near.filter((x) => DRINK.has(x.s[3]) && x.d <= WALK_MAX_KM).slice(0, 2).map((x) => pick(x, true)) };
  }
  return { walkable: false, eat: dinner.slice(0, 3).map((x) => pick(x, false)), drink: [] };
}

export interface SunsetSpot { p: PlanPlace; walk?: number; drive?: number }
/** Somewhere open-air for the last light: the nearest beach within a short drive. Never a trail or a waterfall at dusk. */
export function sunsetSpot(pool: PlanPlace[], from: LL): SunsetSpot | null {
  const best = pool.filter((p) => p.g === "beach")
    .map((p) => ({ p, d: km(from, p.ll) })).filter((x) => x.d <= 8).sort((a, b) => a.d - b.d)[0];
  if (!best) return null;
  return best.d <= WALK_MAX_KM ? { p: best.p, walk: walkMinutes(best.d) } : { p: best.p, drive: driveMinutes(best.d) };
}

/** What is on tonight in the district the evening starts from (island-wide events count everywhere). */
export const eventsTonight = (events: TonightEvent[], district: string | undefined) =>
  events.filter((e) => e.district === "all" || (!!district && e.district === district)).slice(0, 3);
