import { nextDepartures, type Departure, type StopTimes } from "./busTimes";
import { walkMinutes } from "./geo";
import type { StopNear } from "./direct";
import { isIntercity } from "./towns";

/** Minutes to spare at the stop, on top of the walking estimate. */
export const SPARE = 3;

export interface Leave extends Departure { walk: number; by: number; from: StopNear; air?: boolean; town?: boolean }

/** A bus whose destination is an airport. */
export const toAirport = (to: string) => /airport/i.test(to);

/** Round down to the 5 minutes, so "leave by" is an easy time to remember and never later than needed. */
export const down5 = (m: number) => Math.floor(m / 5) * 5;

/**
 * The next buses from the stops near a place, each with the time to leave the place to catch it:
 * departure, minus the walk to the stop (estimate), minus a few minutes to spare, rounded down to the 5 minutes.
 * Buses you can no longer reach on foot are left out. The next airport bus always gets a row, because that is the one
 * people can't afford to miss, and so does the next intercity bus.
 */
export function leaveTimes(stops: StopNear[], data: Record<string, StopTimes>, date: string, mins: number, limit = 4, within = 6 * 60): Leave[] {
  const byId = new Map(stops.map((s) => [s.id, s]));
  const deps = nextDepartures(Object.fromEntries(stops.filter((s) => data[s.id]).map((s) => [s.id, data[s.id]])), date, mins, 40, within);
  const out: Leave[] = [];
  for (const d of deps) {
    const from = byId.get(d.stop)!;
    const walk = walkMinutes(from.d);
    const by = down5(d.at - walk - SPARE);
    if (by < mins - 1 && d.at - walk < mins) continue; // can't make it any more
    const row: Leave = { ...d, walk, by: Math.max(by, mins), from, ...(toAirport(d.to) ? { air: true } : {}), ...(isIntercity(d.op) ? { town: true } : {}) };
    // the same bus a stop or two along the road: keep the stop with the shorter walk
    const same = out.findIndex((o) => o.route === d.route && o.to === d.to && Math.abs(o.at - d.at) <= 6);
    if (same >= 0) { if (walk < out[same].walk) out[same] = row; continue; }
    out.push(row);
  }
  const top = out.slice(0, limit);
  // the bus people can't afford to miss, and the one out of town, always get a row
  const air = out.find((d) => d.air);
  if (air && !top.includes(air)) top[top.length - 1] = air;
  const town = out.find((d) => d.town && !d.air);
  if (town && !top.includes(town)) { const i = top.length - (top.at(-1)?.air ? 2 : 1); if (i >= 0) top[i] = town; }
  return top.sort((a, b) => a.at - b.at);
}

/** The last departure of the service day for each destination from these stops, at or after now. */
export function lastToday(stops: StopNear[], data: Record<string, StopTimes>, date: string, mins: number): Departure[] {
  const deps = nextDepartures(Object.fromEntries(stops.filter((s) => data[s.id]).map((s) => [s.id, data[s.id]])), date, mins, 400, 27 * 60 - mins);
  const last = new Map<string, Departure>();
  for (const d of deps) last.set(d.to, d);
  return [...last.values()].sort((a, b) => a.at - b.at);
}
