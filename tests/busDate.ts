import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

// A Wednesday inside the timetable we hold. The weekly refresh moves the start date on, so a fixed date in a test
// falls out of it within a week. Public holidays run a Sunday service, so skip those.
const HOLIDAYS = ["12-25", "12-26", "01-01", "01-06"];
export function timetableWednesday(): string {
  const d0 = (JSON.parse(gunzipSync(readFileSync("data/bus_times.json.gz")).toString()) as { d0: string }).d0;
  const d = new Date(`${d0}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() !== 3 || HOLIDAYS.includes(d.toISOString().slice(5, 10))) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
