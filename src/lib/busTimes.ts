/** Scheduled departures from the official timetables (public/data/bus/<stop>.json, built by scripts/bus). */

export type StopTimes = {
  d0: string; // first day of the timetable, YYYY-MM-DD
  svc: Record<string, string>; // service -> "0101…" one character per day from d0
  r: [route: string, to: string, op: string, colour: string, times: Record<string, string>, pos?: number][];
  /** "route|final stop" of trips that end here */
  e?: string[];
};

export type Departure = { route: string; to: string; op: string; colour: string; at: number; stop: string; late?: number }; // late: minutes behind the timetable, when the bus is reporting live

/** Live rows from /api/bus-live: [stop number, route number, scheduled minute of the day, delay in seconds]. */
export type LiveRow = [string, string, number, number];
export const liveKey = (stopNum: string, route: string, at: number) => `${stopNum}|${route}|${((at % 1440) + 1440) % 1440}`;
export const liveMap = (rows: LiveRow[]) => new Map(rows.map(([s, r, m, d]) => [liveKey(s, r, m), d]));
const stopNum = (id: string) => id.slice(id.lastIndexOf("-") + 1);

/** Day number and minutes past midnight in Cyprus, whatever the visitor's own clock zone. */
export function cyClock(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Nicosia", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, mins: Number(p.hour) * 60 + Number(p.minute) };
}

const dayIndex = (d0: string, date: string) => Math.round((Date.parse(date + "T00:00:00Z") - Date.parse(d0 + "T00:00:00Z")) / 864e5);

/**
 * Next departures after `mins` on `date`, across one or more stops. Looks at yesterday (trips after
 * midnight), today and tomorrow, so the last bus of the night and the first of the morning both show.
 * `at` is minutes from today's midnight (over 1440 means tomorrow).
 */
export function nextDepartures(stops: Record<string, StopTimes>, date: string, mins: number, limit = 5, within = 24 * 60, live?: Map<string, number>): Departure[] {
  const out: Departure[] = [];
  const seen = new Set<string>();
  for (const [stop, st] of Object.entries(stops)) {
    const i = dayIndex(st.d0, date);
    for (const [route, to, op, colour, times] of st.r) {
      for (const [k, list] of Object.entries(times)) {
        const days = st.svc[k] || "";
        for (const off of [-1, 0, 1]) {
          if (days[i + off] !== "1") continue;
          for (const t of list.split(" ")) {
            const at = Number(t) + off * 1440;
            if (at < mins - (live?.size ? 90 : 0) || at > mins + within) continue;
            const key = `${route}|${to}|${at}`; // the same bus listed at both stops of a pair
            if (seen.has(key)) continue;
            const d = live?.get(liveKey(stopNum(stop), route, at));
            const late = d === undefined ? undefined : Math.round(d / 60);
            if ((late === undefined ? at : at + late) < mins) continue;
            seen.add(key);
            out.push({ route, to, op, colour, at, stop, late });
          }
        }
      }
    }
  }
  const due = (x: Departure) => x.at + (x.late ?? 0);
  return out.sort((a, b) => due(a) - due(b) || a.route.localeCompare(b.route)).slice(0, limit);
}

/** True when the timetable covers this date. */
export function covers(st: StopTimes, date: string) {
  const i = dayIndex(st.d0, date);
  return Object.values(st.svc).some((s) => i >= 0 && i < s.length);
}

export function clockText(at: number) {
  const m = ((at % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** "Now", "in 6 min", "14:35" or "Tomorrow 06:10". */
export function whenText(at: number, mins: number) {
  const d = at - mins;
  if (d <= 0) return "Now";
  if (d < 60) return `in ${d} min`;
  return at >= 1440 ? `Tomorrow ${clockText(at)}` : clockText(at);
}

/** "on time", "3 min late", "2 min early" */
export function lateText(late: number) {
  if (Math.abs(late) < 1) return "on time";
  return late > 0 ? `${late} min late` : `${-late} min early`;
}
