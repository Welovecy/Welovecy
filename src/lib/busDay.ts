/**
 * A day out by bus: one direct bus there, one direct bus back, from the official timetables, worked out on
 * the phone. Never a trip with no way home: a day is only offered when a direct bus back leaves after the visit.
 */
import { directBuses, lastBack, type Back, type Direct, type StopNear } from "./direct";
import type { StopTimes } from "./busTimes";
import { km, walkMinutes } from "./geo";
import { BUDGET, eligible, rng, score, visit, type Choice, type PlanPlace, type Season } from "./planner";
import { stopsNear } from "./direct";
import type { StopEntry } from "./here";
import type { LL } from "./types";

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

/** Places that want a booking: a bus day leads with somewhere you can simply turn up, unless the mood asks. */
export const NEEDS_BOOKING = new Set<PlanPlace["g"]>(["spa", "golf", "boat", "adventure", "stars"]);
/** After mid-afternoon a day out by bus is tomorrow's plan. */
export const LATE = 15 * 60;
/** When a bus day starts, from the Cyprus clock: today from now (not before 07:00), or tomorrow from 09:00. */
export function busClock(now: { date: string; mins: number }): { date: string; mins: number; tomorrow: boolean } {
  const tomorrow = now.mins >= LATE;
  return { tomorrow, date: tomorrow ? new Date(Date.parse(`${now.date}T12:00:00Z`) + 86400000).toISOString().slice(0, 10) : now.date, mins: tomorrow ? 9 * 60 : Math.max(now.mins, 7 * 60) };
}
export interface BusCand { p: PlanPlace; place: Ends }
/**
 * Step one, with no timetable read: the stops to start from, and the ten best places (by the planner's own
 * score) that a direct bus from here reaches and returns from. `null` when no stop is near the start.
 */
export function busCandidates(all: PlanPlace[], c: Choice, s: Season, from: LL, stops: StopEntry[], ix: ReachIndex, seed: number, seen: Set<string>, pin?: string): { home: Ends; cands: BusCand[] } | null {
  const home = { out: spread(ix, stopsNear(from, stops, 1.0, 60, true)), in: spread(ix, stopsNear(from, stops, 1.0, 60, false)) };
  if (!home.out.length) return null;
  const rand = rng(seed * 11 + 3);
  const ranked = all.filter((p) => eligible(p, c, s) && !seen.has(p.i)).map((p) => [km(from, p.ll), p] as const).filter(([d]) => d >= 0.8 && d <= 70)
    .map(([, p]) => [p.i === pin ? 99 : score(p, c, s, from, rand) - (NEEDS_BOOKING.has(p.g) && !(c.mood === "Relax" && p.g === "spa") ? 3 : p.call ? 1.5 : 0), p] as const).sort((a, b) => b[0] - a[0]);
  const cands: BusCand[] = [];
  for (const [, p] of ranked) {
    const place = { in: stopsNear(p.ll, stops, 0.7, 3, false), out: stopsNear(p.ll, stops, 0.7, 3, true) };
    if (!anyReach(ix, home.out, place.in) || !anyReach(ix, place.out, home.in)) continue;
    cands.push({ p, place });
    if (cands.length >= 10) break;
  }
  return { home, cands };
}
/** The stop ids whose timetables step two needs. */
export const busStopIds = (x: { home: Ends; cands: BusCand[] }) => [...new Set([...x.home.out, ...x.home.in, ...x.cands.flatMap((y) => [...y.place.in, ...y.place.out])].map((y) => y.id))];
/** Step two, with the timetables: up to three days that work, each with a second place on foot when there is half a day or more. */
export function busDaysFrom(x: { home: Ends; cands: BusCand[] }, all: PlanPlace[], c: Choice, s: Season, seen: Set<string>, data: Record<string, StopTimes>, date: string, mins: number): BusDay[] {
  const pool = all.filter((p) => eligible(p, c, s) && !seen.has(p.i) && !NEEDS_BOOKING.has(p.g));
  const limit = BUDGET[c.time][0] + 60;
  const days = x.cands.map((y) => {
    const one = busDay(y.p, visit(y.p, s), x.home, y.place, data, date, mins);
    if (!one || BUDGET[c.time][1] < 2) return one;
    for (const q of walkable(y.p, pool).slice(0, 3)) { const two = busDayTwo(y.p, visit(y.p, s), q, visit(q, s), x.home, y.place, data, date, mins); if (two && two.home - two.leave <= limit) return two; }
    return one;
  }).filter((d): d is BusDay => !!d);
  const fit = days.filter((d) => d.home - d.leave <= limit);
  return (fit.length ? fit : [...days].sort((a, b) => a.home - a.leave - (b.home - b.leave))).slice(0, 3);
}
