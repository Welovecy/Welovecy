/**
 * Direct buses from one point to another, worked out in the browser from the per-stop timetable files.
 * A bus is direct when the same route and final stop call at a stop near you and later at a stop near
 * the place (each stop's position along the trip is in the timetable), or when that trip ends there.
 */
import { nextDepartures, type StopTimes } from "./busTimes";
import { km, walkMinutes } from "./geo";
import type { LL } from "./types";
import type { StopEntry } from "./here";

export interface StopNear { id: string; n: string; ll: LL; d: number }
export interface Direct {
  route: string; to: string; op: string; colour: string;
  from: StopNear; off: StopNear;
  /** departure, minutes from today's midnight in Cyprus (over 1440 = tomorrow) */
  at: number;
  /** minutes on the bus from the timetable, when the trip doesn't end at the stop you get off */
  ride?: number;
  /** door to door estimate: walk, wait, ride, walk */
  total: number;
}

/** Stops near a point, nearest first. `departing` keeps only stops with buses leaving them. */
export function stopsNear(ll: LL, stops: StopEntry[], within: number, max: number, departing: boolean): StopNear[] {
  return stops
    .filter((s) => !departing || s[4])
    .map((s) => ({ id: s[0], n: s[3], ll: [s[1], s[2]] as LL, d: km(ll, [s[1], s[2]]) }))
    .filter((s) => s.d <= within)
    .sort((a, b) => a.d - b.d)
    .slice(0, max);
}

export function directBuses(from: StopNear[], to: StopNear[], data: Record<string, StopTimes>, date: string, mins: number, limit = 3): Direct[] {
  const best = new Map<string, Direct>();
  for (const a of from) {
    const A = data[a.id];
    if (!A?.r?.length) continue;
    for (const row of A.r) {
      const [route, head, op, colour, , pa] = row;
      for (const b of to) {
        if (b.id === a.id || km(a.ll, b.ll) < 0.4) continue; // a short walk, not a bus ride
        const B = data[b.id];
        if (!B) continue;
        const later = pa !== undefined && B.r.find((r) => r[0] === route && r[1] === head && r[5] !== undefined && r[5] > pa);
        const ends = B.e?.includes(`${route}|${head}`);
        if (!later && !ends) continue;
        const dep = nextDepartures({ [a.id]: { ...A, r: [row] } }, date, mins + walkMinutes(a.d), 1, 18 * 60)[0];
        if (!dep) continue;
        let ride: number | undefined;
        if (later) {
          // the same trip reaches the second stop after the first: at least a minute per km
          const arr = nextDepartures({ [b.id]: { ...B, r: [later] } }, date, dep.at + Math.max(1, Math.floor(km(a.ll, b.ll))), 1, 180)[0];
          if (arr) ride = arr.at - dep.at;
        }
        const total = dep.at - mins + (ride ?? Math.round(km(a.ll, b.ll) * 2.5)) + walkMinutes(b.d);
        const key = `${route}|${head}`;
        const cur = best.get(key);
        if (!cur || total < cur.total) best.set(key, { route, to: head, op, colour, from: a, off: b, at: dep.at, ride, total });
      }
    }
  }
  return [...best.values()].sort((x, y) => x.total - y.total).slice(0, limit);
}
