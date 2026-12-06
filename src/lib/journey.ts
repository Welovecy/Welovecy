/**
 * A trip to another town with one change: a local bus (or a short walk) to a stop where the intercity bus calls,
 * then the intercity bus. Worked out in the browser from the per-stop timetable files, like direct buses.
 */
import { nextDepartures, sameTripAt, type StopTimes } from "./busTimes";
import { km, walkMinutes } from "./geo";
import { down5, SPARE } from "./leaveBy";
import { directBuses, type StopNear } from "./direct";
import type { LL } from "./types";
import { isIntercity, townOf } from "./towns";

export { townOf, isIntercity, headText } from "./towns";

export const TOWNS = ["Larnaca", "Nicosia", "Limassol", "Paphos"] as const;
/** Town centres, for local buses that run all the way into town with no change. */
export const TOWN_CENTRE: Record<string, LL> = { Larnaca: [34.915, 33.63], Nicosia: [35.17, 33.36], Limassol: [34.68, 33.04], Paphos: [34.775, 32.43] };
/** Minutes we ask for between getting off one bus and the intercity bus leaving: missing it can cost over an hour. */
export const CHANGE = 8;

/** A stop where intercity buses call: id, lat, lng, name, and for each town "route|last stop" -> minutes to the last timed stop in that town. */
export type Hub = [string, number, number, string, Record<string, Record<string, number | null>>];

export interface Ride { route: string; to: string; colour: string; stop: string; at: number; late?: number }
export interface Journey {
  town: string;
  /** when to set off: minutes from today's midnight in Cyprus */
  by: number;
  /** the walk to the first stop, minutes (estimate) */
  walk: number;
  from: StopNear;
  /** the local bus, when the intercity stop is not within a walk */
  first?: Ride & { arr: number; est: boolean };
  hub: { id: string; n: string };
  /** minutes to spare at the change */
  spare?: number;
  second: Ride;
  /** minutes on the intercity bus to its last timed stop in the town, from the timetable */
  ride: number | null;
  /** the intercity bus after this one, in case the first is missed */
  after?: number;
  /** a local bus all the way, no change: where it drops you in town */
  off?: { n: string; d: number };
}

type Row = StopTimes["r"][number];
const only = (st: StopTimes, rows: Row[]): StopTimes => ({ ...st, r: rows });
const due = (d: { at: number; late?: number }) => d.at + Math.max(0, d.late ?? 0);

export function planJourney(
  town: string, near: StopNear[], hubs: (StopNear & { rides: Record<string, number | null> })[],
  data: Record<string, StopTimes>, date: string, mins: number, live?: Map<string, number>,
): Journey | null {
  // a walk to the intercity stop beats a local bus to another one, unless the bus catches a clearly earlier departure
  let walkBest: Journey | null = null, busBest: Journey | null = null;
  const earlier = (j: Journey, cur: Journey | null) => !cur || due(j.second) < due(cur.second) || (due(j.second) === due(cur.second) && j.by > cur.by);
  for (const h of hubs) {
    const H = data[h.id];
    if (!H) continue;
    const out = H.r.filter((r) => isIntercity(r[2]) && townOf(r[1]) === town);
    if (!out.length) continue;
    const seconds = nextDepartures({ [h.id]: only(H, out) }, date, mins, 8, 10 * 60, live);
    const pick = (i: number, j: Omit<Journey, "town" | "hub" | "second" | "ride" | "after">) => {
      const s = seconds[i];
      const cand: Journey = { ...j, town, hub: { id: h.id, n: h.n }, second: { route: s.route, to: s.to, colour: s.colour, stop: h.id, at: s.at, late: s.late }, ride: h.rides[`${s.route}|${s.to}`] ?? null, after: seconds[i + 1]?.at };
      if (cand.first) { if (earlier(cand, busBest)) busBest = cand; } else if (earlier(cand, walkBest)) walkBest = cand;
    };
    // close enough to walk to the intercity stop
    if (h.d <= 0.8) {
      const w = walkMinutes(h.d);
      const i = seconds.findIndex((s) => due(s) >= mins + w + 1);
      if (i >= 0) pick(i, { by: Math.max(mins, down5(seconds[i].at - w - SPARE)), walk: w, from: h });
      continue;
    }
    // a local bus to the intercity stop
    for (const a of near) {
      const A = data[a.id];
      if (!A?.r?.length || a.id === h.id || km(a.ll, h.ll) < 0.4) continue;
      const w = walkMinutes(a.d);
      for (const row of A.r) {
        const [route, head, , colour, , pa] = row;
        const later = pa !== undefined ? H.r.find((r) => r[0] === route && r[1] === head && r[5] !== undefined && r[5] > pa) : undefined;
        const ends = H.e?.includes(`${route}|${head}`);
        if (!later && !ends) continue;
        const deps = nextDepartures({ [a.id]: only(A, [row]) }, date, mins + w, 14, 10 * 60, live);
        const legs = deps.map((d) => {
          const gap = Math.max(1, Math.floor(km(a.ll, h.ll)));
          const hit = later ? sameTripAt(row, later, d.at) ?? nextDepartures({ [h.id]: only(H, [later]) }, date, d.at + gap, 1, 180)[0]?.at : undefined;
          const arr = (hit ?? d.at + Math.max(2, Math.round(km(a.ll, h.ll) * 2.5))) + Math.max(0, d.late ?? 0);
          return { route, to: head, colour, stop: a.id, at: d.at, late: d.late, arr, est: !hit };
        });
        seconds.forEach((s, i) => {
          const ok = legs.filter((l) => l.arr + CHANGE <= due(s)).at(-1);
          if (ok) pick(i, { by: Math.max(mins, down5(ok.at - w - SPARE)), walk: w, from: a, first: ok, spare: due(s) - ok.arr });
        });
      }
    }
  }
  const w = walkBest as Journey | null, b = busBest as Journey | null;
  if (w && b) return due(b.second) + 20 <= due(w.second) ? b : w;
  return w ?? b;
}

const arrives = (j: Journey) => due(j.second) + (j.ride ?? 24 * 60);

/**
 * The trip we would take: a local bus straight into town when one gets there about as soon as changing for the
 * intercity bus (no change is worth a quarter of an hour), otherwise the walk or local bus to the intercity bus.
 * `alt` is the other way, when both exist.
 */
export function bestToTown(
  town: string, near: StopNear[], hubs: (StopNear & { rides: Record<string, number | null> })[], centre: StopNear[],
  data: Record<string, StopTimes>, date: string, mins: number, live?: Map<string, number>,
): { main: Journey; alt?: Journey } | null {
  const viaHub = planJourney(town, near, hubs, data, date, mins, live);
  const d = directBuses(near, centre, data, date, mins, 4).filter((x) => x.ride !== undefined && !isIntercity(x.op)).sort((a, b) => a.at + a.ride! - (b.at + b.ride!))[0];
  const w = d ? walkMinutes(d.from.d) : 0;
  const direct: Journey | null = d ? {
    town, by: Math.max(mins, down5(d.at - w - SPARE)), walk: w, from: d.from, hub: { id: d.from.id, n: d.from.n },
    second: { route: d.route, to: d.to, colour: d.colour, stop: d.from.id, at: d.at, late: live?.get(`${d.from.id.slice(d.from.id.lastIndexOf("-") + 1)}|${d.route}|${d.at % 1440}`) === undefined ? undefined : Math.round(live!.get(`${d.from.id.slice(d.from.id.lastIndexOf("-") + 1)}|${d.route}|${d.at % 1440}`)! / 60) },
    ride: d.ride!, off: { n: d.off.n, d: d.off.d },
  } : null;
  if (!viaHub && !direct) return null;
  if (!viaHub) return { main: direct! };
  if (!direct) return { main: viaHub };
  return arrives(direct) <= arrives(viaHub) + 15 ? { main: direct, alt: viaHub } : { main: viaHub, alt: direct };
}
