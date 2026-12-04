import { nextDepartures, type Departure, type StopTimes } from "./busTimes";
import { walkMinutes } from "./geo";
import type { StopNear } from "./direct";

/** Minutes to spare at the stop, on top of the walking estimate. */
export const SPARE = 3;

export interface Leave extends Departure { walk: number; by: number; from: StopNear; air?: boolean }

/** A bus whose destination is an airport. */
export const toAirport = (to: string) => /airport/i.test(to);

/** Round down to the 5 minutes, so "leave by" is an easy time to remember and never later than needed. */
export const down5 = (m: number) => Math.floor(m / 5) * 5;

/**
 * The next buses from the stops near a place, each with the time to leave the place to catch it:
 * departure, minus the walk to the stop (estimate), minus a few minutes to spare, rounded down to the 5 minutes.
 * Buses you can no longer reach on foot are left out. The next airport bus always gets a row, because that is the one
 * people can't afford to miss.
 */
export function leaveTimes(stops: StopNear[], data: Record<string, StopTimes>, date: string, mins: number, limit = 4, within = 6 * 60): Leave[] {
  const byId = new Map(stops.map((s) => [s.id, s]));
  const deps = nextDepartures(Object.fromEntries(stops.filter((s) => data[s.id]).map((s) => [s.id, data[s.id]])), date, mins, 40, within);
  const out: Leave[] = [];
  const seen = new Set<string>();
  for (const d of deps) {
    const from = byId.get(d.stop)!;
    const walk = walkMinutes(from.d);
    const by = down5(d.at - walk - SPARE);
    const key = `${d.route}|${d.to}|${d.at}`;
    if (by < mins - 1 && d.at - walk < mins) continue; // can't make it any more
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...d, walk, by: Math.max(by, mins), from, ...(toAirport(d.to) ? { air: true } : {}) });
  }
  const top = out.slice(0, limit);
  const air = out.find((d) => d.air);
  if (air && !top.includes(air)) top[top.length - 1] = air;
  return top;
}

/** The last departure of the service day for each destination from these stops, at or after now. */
export function lastToday(stops: StopNear[], data: Record<string, StopTimes>, date: string, mins: number): Departure[] {
  const deps = nextDepartures(Object.fromEntries(stops.filter((s) => data[s.id]).map((s) => [s.id, data[s.id]])), date, mins, 400, 27 * 60 - mins);
  const last = new Map<string, Departure>();
  for (const d of deps) last.set(d.to, d);
  return [...last.values()].sort((a, b) => a.at - b.at);
}
