import { DEST_CENTRE } from "./centres";
import { DISTRICTS, dutyHours, dutyOn } from "./duty";
import { EVENTS, overlaps, type CyEvent } from "./events";
import { fuelWeek } from "./fuel";
import { CLIMATE, cyTime, sunTimes } from "./weather";

export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T12:00:00Z"));
export const dayLong = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** What is true of a date whenever you ask: sunrise and sunset (middle of the island, good to a few minutes anywhere on it) and the sea's average for the month. */
export function dayFacts(iso: string) {
  const s = sunTimes(new Date(iso + "T10:00:00Z"), DEST_CENTRE.limassol);
  const m = Number(iso.slice(5, 7)) - 1;
  const seas = (["ayianapa", "larnaca", "limassol", "paphos"] as const).map((k) => CLIMATE[k]?.sea?.[m]).filter((x): x is number => typeof x === "number");
  return { rise: cyTime(s.rise), set: cyTime(s.set), sea: seas.length ? Math.round(seas.reduce((a, b) => a + b, 0) / seas.length) : null };
}

const span = (e: CyEvent) => (Date.parse((e.end || e.start!) + "T12:00:00Z") - Date.parse(e.start! + "T12:00:00Z")) / 864e5;

/** Everything else on the morning page: tonight's duty pharmacies, the week's fuel, and what is on today (short events first, the season-long ones after). */
export function morningFacts(iso: string) {
  const on = EVENTS.filter((e) => e.status !== "dates_tbc" && overlaps(e, iso, iso)).sort((a, b) => span(a) - span(b) || a.name.localeCompare(b.name));
  return {
    ...dayFacts(iso),
    duty: { hours: dutyHours(iso).text, n: DISTRICTS.reduce((t, d) => t + (dutyOn(d.id, iso)?.length ?? 0), 0) },
    fuel: fuelWeek(),
    on,
  };
}
