/**
 * A day out by bus: one direct bus there, one direct bus back, from the official timetables, worked out on
 * the phone. Never a trip with no way home: a day is only offered when a direct bus back leaves after the visit.
 */
import { directBuses, lastBack, type Back, type Direct, type StopNear } from "./direct";
import type { StopTimes } from "./busTimes";
import { km, walkMinutes } from "./geo";
import type { PlanPlace } from "./planner";

export interface ReachIndex { k: string[]; s: Record<string, number[]>; e: Record<string, number[]> }

/** True when a bus calling at stop `a` goes on to stop `b` without a change. */
export function reaches(ix: ReachIndex, a: string, b: string): boolean {
  const A = ix.s[a];
  if (!A || a === b) return false;
  const B = ix.s[b] ?? [], E = ix.e[b] ?? [];
  for (let i = 0; i < A.length; i += 2) {
    if (E.includes(A[i])) return true;
    for (let j = 0; j < B.length; j += 2) if (B[j] === A[i] && B[j + 1] > A[i + 1]) return true;
  }
  return false;
}
export const anyReach = (ix: ReachIndex, from: StopNear[], to: StopNear[]) => from.some((a) => to.some((b) => km(a.ll, b.ll) >= 0.4 && reaches(ix, a.id, b.id)));

/** Minutes kept in hand at each stop. */
export const SPARE = 3;
export interface Ends { out: StopNear[]; in: StopNear[] }
export interface BusDay {
  p: PlanPlace;
  /** leave the start, on foot */
  leave: number;
  out: Direct;
  /** at the place's door */
  arrive: number;
  /** minutes at the place */
  stay: number;
  /** leave the place, on foot */
  walkBack: number;
  ret: Direct;
  /** back at the start */
  home: number;
  /** the last direct bus back of the day, and the first one tomorrow */
  last: Back; next: Back | null;
  /** a second place a short walk from the first, on the same pair of buses */
  extra?: { p: PlanPlace; walk: number; at: number; stay: number };
}

/** Places a short walk from the first stop that could share its buses: another kind of place, nearest first. */
export function walkable(first: PlanPlace, pool: PlanPlace[], within = 1.2): PlanPlace[] {
  return pool.filter((q) => q.i !== first.i && q.g !== first.g && km(first.ll, q.ll) <= within).sort((a, b) => km(first.ll, a.ll) - km(first.ll, b.ll));
}
/**
 * The same day with a second place on foot. The buses are worked out for both visits and the walk between
 * them, there and back, so the stop for the bus home is still the one by the first place.
 */
export function busDayTwo(p: PlanPlace, visit1: number, q: PlanPlace, visit2: number, home: Ends, place: Ends, data: Record<string, StopTimes>, date: string, mins: number): BusDay | null {
  const walk = walkMinutes(km(p.ll, q.ll));
  const d = busDay(p, visit1 + visit2 + walk * 2, home, place, data, date, mins);
  if (!d || d.stay < visit1 * 0.6 + visit2 * 0.6 + walk * 2) return null;
  const spare = d.stay - walk * 2, s1 = Math.round((spare * visit1) / (visit1 + visit2));
  return { ...d, extra: { p: q, walk, at: d.arrive + s1 + walk, stay: spare - s1 } };
}
const ride = (d: Direct) => d.ride ?? Math.round(km(d.from.ll, d.off.ll) * 2.5);

/**
 * The day for one place, or null when the buses do not work: no direct bus out, no direct bus back after a
 * proper visit, or a return that would only be tomorrow morning. `mins` is when they could set off.
 */
export function busDay(p: PlanPlace, visit: number, home: Ends, place: Ends, data: Record<string, StopTimes>, date: string, mins: number): BusDay | null {
  const out = directBuses(home.out, place.in, data, date, mins + SPARE, 4).sort((a, b) => a.at + ride(a) + walkMinutes(a.off.d) - (b.at + ride(b) + walkMinutes(b.off.d)))[0];
  if (!out || out.at - mins > 150) return null; // more than two and a half hours until the bus: not today's plan
  const last = lastBack(place.out, home.in, data, date);
  if (!last.last) return null;
  const arrive = out.at + ride(out) + walkMinutes(out.off.d);
  const pick = (stay: number) => directBuses(place.out, home.in, data, date, arrive + stay, 3).filter((d) => d.at <= last.last!.at).sort((a, b) => a.at - b.at)[0];
  // the full visit if a bus follows it; otherwise a shorter one, but never under 45 minutes
  let ret = pick(visit), stay = visit;
  if (!ret) { stay = Math.max(45, Math.round(visit * 0.6)); ret = pick(stay); }
  if (!ret) return null;
  const walkBack = ret.at - walkMinutes(ret.from.d) - SPARE;
  if (walkBack - arrive < 45) return null;
  return { p, leave: out.at - walkMinutes(out.from.d) - SPARE, out, arrive, stay: walkBack - arrive, walkBack, ret, home: ret.at + ride(ret) + walkMinutes(ret.off.d), last: last.last, next: last.first };
}

/**
 * The stops worth trying near a start: nearest first, but only stops that add a route the nearer ones
 * do not have. (The eight stops nearest Nicosia's old town are all on one small loop; the square with
 * every other route is 600 m on.)
 */
export function spread(ix: ReachIndex, near: StopNear[], max = 8): StopNear[] {
  const seen = new Set<number>(), out: StopNear[] = [];
  for (const s of near) {
    const keys = [...(ix.s[s.id] ?? []).filter((_, i) => i % 2 === 0), ...(ix.e[s.id] ?? [])];
    if (!keys.some((k) => !seen.has(k))) continue;
    keys.forEach((k) => seen.add(k));
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}
