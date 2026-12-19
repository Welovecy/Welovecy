import { BUS } from "./data";
import { WALK_MAX_KM, driveMinutes, km, walkMinutes } from "./geo";

/**
 * "Getting here" for a business whose own map pin we hold: the nearest bus stop and rough drives from the places visitors stay.
 * Everything is worked out from distance, so every line is an estimate and says so. Never a route, never a road name.
 */
type LL = [number, number];
const TOWNS: [string, LL][] = [
  ["Protaras", [35.0125, 34.0575]], ["Ayia Napa", [34.989, 34.0]], ["Paralimni", [35.039, 33.982]], ["Larnaca", [34.9167, 33.636]],
  ["Limassol", [34.6786, 33.0413]], ["Nicosia", [35.17, 33.36]], ["Paphos", [34.757, 32.41]], ["Polis", [35.036, 32.426]],
];
const AIRPORTS: [string, LL][] = [["Larnaca Airport", [34.8751, 33.6249]], ["Paphos Airport", [34.718, 32.4857]]];

export interface GettingHere { stop: { id: string; n: string; mins: number } | null; drives: { from: string; mins: number }[] }

export function gettingHere(ll: LL): GettingHere {
  let best: { id: string; n: string; d: number } | null = null;
  for (const s of BUS.stops) { const d = km(ll, s.ll as LL); if (!best || d < best.d) best = { id: s.i, n: s.n, d }; }
  const stop = best && best.d <= WALK_MAX_KM ? { id: best.id, n: best.n, mins: walkMinutes(best.d) } : null;
  const near = (list: [string, LL][], n: number, minKm: number) =>
    list.map(([from, p]) => ({ from, d: km(ll, p) })).filter((x) => x.d >= minKm).sort((a, b) => a.d - b.d).slice(0, n).map((x) => ({ from: x.from, mins: driveMinutes(x.d) }));
  // towns nearer than 2 km are where it already is: saying "3 min drive from Paralimni" of a Paralimni shop tells nobody anything
  return { stop, drives: [...near(TOWNS, 2, 2), ...near(AIRPORTS, 1, 0)] };
}
