/**
 * Direct buses from one point to another, worked out in the browser from the per-stop timetable files.
 * A bus is direct when the same route and final stop call at a stop near you and later at a stop near
 * the place (each stop's position along the trip is in the timetable), or when that trip ends there.
 */
import { nextDepartures, sameTripAt, type StopTimes } from "./busTimes";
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
          const same = sameTripAt(row, later, dep.at);
          const arr = same ?? nextDepartures({ [b.id]: { ...B, r: [later] } }, date, dep.at + Math.max(1, Math.floor(km(a.ll, b.ll))), 1, 180)[0]?.at;
          if (arr !== undefined) ride = arr - dep.at;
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

export interface Back { route: string; to: string; from: StopNear; off: StopNear; at: number }

/**
 * The last direct bus of the service day from stops near a place back to stops near where you came from,
 * and the first one the next morning. Used so we never send someone out on a trip with no way back.
 * `at` is minutes from today's midnight (a bus just after midnight counts as today's, up to 03:00).
 */
export function lastBack(place: StopNear[], home: StopNear[], data: Record<string, StopTimes>, date: string): { last: Back | null; first: Back | null } {
  let last: Back | null = null, first: Back | null = null;
  for (const a of place) {
    const A = data[a.id];
    if (!A?.r?.length) continue;
    for (const row of A.r) {
      const [route, head, , , , pa] = row;
      for (const b of home) {
        if (b.id === a.id || km(a.ll, b.ll) < 0.4) continue;
        const B = data[b.id];
        if (!B) continue;
        const later = pa !== undefined && B.r.some((r) => r[0] === route && r[1] === head && r[5] !== undefined && r[5] > pa);
        const ends = B.e?.includes(`${route}|${head}`);
        if (!later && !ends) continue;
        const one = { [a.id]: { ...A, r: [row] } };
        const today = nextDepartures(one, date, 4 * 60, 400, 23 * 60).filter((d) => d.at <= 27 * 60);
        const t = today.at(-1);
        if (t && (!last || t.at > last.at)) last = { route, to: head, from: a, off: b, at: t.at };
        const morning = nextDepartures(one, date, 1440 + 4 * 60, 1, 12 * 60)[0];
        if (morning && (!first || morning.at < first.at)) first = { route, to: head, from: a, off: b, at: morning.at };
      }
    }
  }
  return { last, first };
}

