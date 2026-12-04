/**
 * Live arrivals and departures for Larnaca (LCA) and Paphos (PFO).
 * Source: AeroDataBox airport board (schedules plus live status where the airport feed has it). We never guess:
 * a flight with no live information is shown as "Scheduled", and the official word is always the airline's
 * and Hermes Airports'. One call per airport covers both directions for 12 hours and is shared by every visitor.
 */
export type AirportId = "LCA" | "PFO";
export const AIRPORTS: Record<AirportId, { name: string; town: string; official: string; guide: string }> = {
  LCA: { name: "Larnaca Airport", town: "Larnaca", official: "https://www.hermesairports.com/flight-info/arrivals-and-departures-lca", guide: "/guides" },
  PFO: { name: "Paphos Airport", town: "Paphos", official: "https://www.hermesairports.com/flight-info/arrivals-and-departures-pfo", guide: "/guides" },
};
export const isAirport = (x: string): x is AirportId => x === "LCA" || x === "PFO";

export type FlightState = "scheduled" | "ontime" | "delayed" | "early" | "checkin" | "boarding" | "closed" | "departed" | "enroute" | "landed" | "cancelled" | "diverted";
export interface Flight {
  no: string;            // "A3 903"
  also?: string[];       // codeshare numbers on the same aircraft
  airline: string;
  place: string;         // where it comes from or goes to
  iata?: string;
  sched: string;         // "12:30" local time in Cyprus
  schedAt: number;       // ms
  now?: string;          // revised local time, when it differs
  delay?: number;        // minutes late (negative = early), only when the feed gives a revised time
  state: FlightState;
  gate?: string; belt?: string; terminal?: string;
  live: boolean;         // the row has live information, not only the timetable
}
export interface Board { airport: AirportId; at: number; arrivals: Flight[]; departures: Flight[]; live: boolean }

type RawTime = { utc?: string; local?: string };
type RawRow = {
  movement?: { airport?: { iata?: string; name?: string }; scheduledTime?: RawTime; revisedTime?: RawTime; terminal?: string; gate?: string; baggageBelt?: string; quality?: string[] };
  number?: string; status?: string; codeshareStatus?: string; isCargo?: boolean; airline?: { name?: string };
};
const ms = (t?: RawTime) => (t?.utc ? Date.parse(t.utc.replace(" ", "T")) : NaN);
const hm = (t?: RawTime) => t?.local?.match(/(\d\d:\d\d)/)?.[1];

/** What we can honestly say about one flight. A delay is only stated when the feed gives a revised time. */
export function stateOf(status: string | undefined, delay: number | undefined, live: boolean, dir: "arr" | "dep"): FlightState {
  switch (status) {
    case "Canceled": case "CanceledUncertain": return "cancelled";
    case "Diverted": return "diverted";
    case "Arrived": return "landed";
    case "Departed": return dir === "dep" ? "departed" : "enroute";
    case "EnRoute": case "Approaching": return dir === "arr" ? (delay !== undefined && delay >= 15 ? "delayed" : "enroute") : "departed";
    case "Boarding": return "boarding";
    case "GateClosed": return "closed";
    case "CheckIn": return delay !== undefined && delay >= 15 ? "delayed" : "checkin";
  }
  if (delay !== undefined && delay >= 15) return "delayed";
  if (status === "Delayed") return "delayed";
  if (delay !== undefined && delay <= -15) return "early";
  // "On time" needs a revised time from the feed that agrees with the timetable; without one we only know the plan
  return live && delay !== undefined ? "ontime" : "scheduled";
}

function rows(list: RawRow[] | undefined, dir: "arr" | "dep", airport: AirportId): Flight[] {
  const out: (Flight & { op?: boolean })[] = [];
  for (const r of list ?? []) {
    const m = r.movement;
    const schedAt = ms(m?.scheduledTime), sched = hm(m?.scheduledTime);
    if (!m || !r.number || !sched || Number.isNaN(schedAt) || r.isCargo) continue;
    // private and training flights slip through as a bare registration, a flight back to the same airport or no destination
    if (!/\d/.test(r.number) || !m.airport?.name || m.airport.name === "Unknown" || m.airport.iata === airport) continue;
    const revAt = ms(m.revisedTime);
    const delay = Number.isNaN(revAt) ? undefined : Math.round((revAt - schedAt) / 60000);
    const live = !!m.quality?.includes("Live") || delay !== undefined;
    const f: Flight & { op?: boolean } = {
      no: r.number, airline: r.airline?.name ?? "", place: m.airport?.name ?? "", iata: m.airport?.iata, sched, schedAt,
      ...(delay !== undefined && Math.abs(delay) >= 1 ? { now: hm(m.revisedTime), delay } : {}),
      state: stateOf(r.status, delay, live, dir), live,
      ...(m.gate ? { gate: m.gate } : {}), ...(m.baggageBelt ? { belt: m.baggageBelt } : {}), ...(m.terminal ? { terminal: m.terminal } : {}),
      op: r.codeshareStatus === "IsOperator",
    };
    // One aircraft can be listed under several numbers (codeshares), and the extra rows often lack the airport code.
    // Same minute and the same airport, or the same minute and the same airline, is the same flight.
    const i = out.findIndex((h) => h.schedAt === schedAt && ((!!f.iata && h.iata === f.iata) || (!!f.airline && h.airline === f.airline && (!f.iata || !h.iata))));
    if (i < 0) { out.push(f); continue; }
    const have = out[i];
    // keep the operating airline's row, or failing that the fuller one, and list the other number beside it
    const better = f.op && !have.op ? true : have.op && !f.op ? false : (!!f.iata && !have.iata) || (f.delay !== undefined && have.delay === undefined);
    const [keep, other] = better ? [f, have] : [have, f];
    const also = [...new Set([...(keep.also ?? []), other.no, ...(other.also ?? [])])].filter((n) => n !== keep.no);
    out[i] = { ...keep, iata: keep.iata ?? other.iata, ...(also.length ? { also } : {}) };
  }
  return out.map(({ op: _op, ...f }) => f).sort((a, b) => a.schedAt - b.schedAt);
}

export function normalise(airport: AirportId, raw: { arrivals?: RawRow[]; departures?: RawRow[] }, at: number): Board {
  const arrivals = rows(raw.arrivals, "arr", airport), departures = rows(raw.departures, "dep", airport);
  return { airport, at, arrivals, departures, live: [...arrivals, ...departures].some((f) => f.live) };
}

/** Words for a state, for the page and for Aphrodite. */
export function stateText(f: Flight, dir: "arr" | "dep"): string {
  const now = f.now ? ` ${f.now}` : "";
  switch (f.state) {
    case "cancelled": return "Cancelled";
    case "diverted": return "Diverted";
    case "landed": return `Landed${now}`;
    case "departed": return `Departed${now}`;
    case "enroute": return f.now ? `In the air, due ${f.now}` : "In the air";
    case "boarding": return "Boarding";
    case "closed": return "Gate closed";
    case "checkin": return "Check-in open";
    case "delayed": return f.now ? `Delayed, now ${f.now}` : "Delayed";
    case "early": return f.now ? `Early, now ${f.now}` : "Early";
    case "ontime": return "On time";
    default: return dir === "arr" ? "Scheduled" : "Scheduled";
  }
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Match a flight number ("A3 903", "fr2212") or a city or airline name. */
export function findFlights(list: Flight[], q: string): Flight[] {
  const n = norm(q);
  if (!n) return list;
  return list.filter((f) => [f.no, ...(f.also ?? [])].some((x) => norm(x).includes(n)) || norm(f.place).includes(n) || norm(f.airline).includes(n) || (f.iata ? norm(f.iata) === n : false));
}

/* ---------- server: one shared copy per airport, refreshed at most every 5 minutes ---------- */
const TTL = 5 * 60_000;
const memo = new Map<AirportId, { at: number; board: Board }>();
export const flightsReady = () => !!process.env.AERODATABOX_KEY;
/** Why the last fetch failed, for our own checks. Never contains the key. */
export let lastError = "";

export async function getBoard(airport: AirportId, nowMs = Date.now()): Promise<Board | null> {
  const have = memo.get(airport);
  if (have && nowMs - have.at < TTL) return have.board;
  // a key pasted from a code sample often carries a quote mark or a space: keep only the key itself
  const key = (process.env.AERODATABOX_KEY ?? "").replace(/[^A-Za-z0-9]/g, "");
  if (!key) { lastError = "no key in this environment"; return null; }
  const base = process.env.AERODATABOX_URL ?? "https://aerodatabox.p.rapidapi.com";
  const url = `${base}/flights/airports/iata/${airport}?offsetMinutes=-120&durationMinutes=720&direction=Both&withLeg=false&withCancelled=true&withCodeshared=true&withCargo=false&withPrivate=false&withLocation=false`;
  const headers: Record<string, string> = base.includes("rapidapi") ? { "X-RapidAPI-Key": key, "X-RapidAPI-Host": new URL(base).host } : { "x-api-market-key": key };
  try {
    const r = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw new Error(`source answered ${r.status}: ${(await r.text()).slice(0, 160)}`);
    const board = normalise(airport, await r.json(), nowMs);
    lastError = "";
    memo.set(airport, { at: nowMs, board });
    return board;
  } catch (e) {
    lastError = e instanceof Error ? e.message : "failed";
    console.error("flights", airport, lastError);
    // a copy up to 30 minutes old is better than nothing; the page shows its time
    return have && nowMs - have.at < 30 * 60_000 ? have.board : null;
  }
}
