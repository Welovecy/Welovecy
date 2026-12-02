import type { LL } from "./types";

/** Great-circle distance in km. */
export function km(a: LL, b: LL): number {
  const R = 6371, t = Math.PI / 180;
  const dLat = (b[0] - a[0]) * t, dLon = (b[1] - a[1]) * t;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function fmtD(d: number): string {
  if (d < 1) return Math.max(50, Math.round((d * 1000) / 50) * 50) + " m";
  return (d < 10 ? d.toFixed(1) : String(Math.round(d))) + " km";
}

/** Road distance is roughly 1.25 to 1.3 times the straight line. */
export const WALK_FACTOR = 1.25;
export const ROAD_FACTOR = 1.3;
/** Urban taxi tariffs (Visit Cyprus, reviewed 18 Nov 2026). Estimates use the night tariff, the highest official rate. */
export const TAXI = { start: 3.8, perKm: 0.95 };
export const TAXI_NIGHT = { start: 4.8, perKm: 1.1 };

export function walkMinutes(d: number): number {
  return Math.max(1, Math.round(((d * WALK_FACTOR) / 5) * 60));
}
/** The night-tariff fare for a straight-line distance, before rounding. */
export function taxiEstimate(d: number): number {
  return TAXI_NIGHT.start + TAXI_NIGHT.perKm * d * ROAD_FACTOR;
}
const round5 = (n: number) => Math.round(n / 5) * 5;
/** Smallest fare we show: short hops cost at least this in practice. */
export const TAXI_MIN = 15;
/**
 * A taxi range in round euros (agreed with Dami, 2 Dec 2026, against real 2026 fares):
 * from the night tariff rounded to the nearest €5 (never under €15), up to €10 more,
 * or 15% more (rounded to €5) once the fare passes €100. Always shown as an estimate.
 */
export function taxiRange(d: number): [number, number] {
  const lo = Math.max(TAXI_MIN, round5(taxiEstimate(d)));
  const hi = lo < 100 ? lo + 10 : Math.max(lo + 10, round5(lo * 1.15));
  return [lo, hi];
}

/** Beyond this a walk stops being the answer and we give the drive. About 15 minutes on foot. */
export const WALK_MAX_KM = 1.2;

/** Rough door-to-door drive: road distance at town speeds for short hops, faster on longer runs. */
export function driveMinutes(d: number): number {
  const road = d * ROAD_FACTOR;
  // first 3 km at 30 km/h in town, the next 7 at 45, then 15 km of main road at 65 and the rest on the
  // motorway at 95, so further is never quicker (Paphos to Ayia Napa comes out about 2 h 10, Larnaca Airport to Protaras about 50 min)
  const hours = Math.min(road, 3) / 30 + Math.min(Math.max(road - 3, 0), 7) / 45 + Math.min(Math.max(road - 10, 0), 15) / 65 + Math.max(road - 25, 0) / 95;
  return Math.max(3, Math.round(hours * 60) + 1);
}

/** "350 m · 5 min walk" for short walks, then "6.4 km · 12 min drive · €12–15 by taxi (estimate)". */
export function howFar(d: number): string {
  if (d <= WALK_MAX_KM) return `${fmtD(d)} · ${walkMinutes(d)} min walk`;
  const [lo, hi] = taxiRange(d);
  return `${fmtD(d)} · ${driveMinutes(d)} min drive · €${lo}–${hi} by taxi (estimate)`;
}

export function directionsTo(ll: LL): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${ll[0]},${ll[1]}`;
}
export function searchMaps(q: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** Republic of Cyprus land boxes used for data checks. Generous but excludes the north. */
export const ROC_SOUTH_LIMIT_LAT = 35.2;
