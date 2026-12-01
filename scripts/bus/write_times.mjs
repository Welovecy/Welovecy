// Runs before `next build`: unpacks data/bus_times.json.gz into one small JSON file per stop
// (public/data/bus/<stop id>.json), so a page fetches only the stops it shows.
import { readFileSync, mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const SRC = "data/bus_times.json.gz";
const OUT = "public/data/bus";
if (!existsSync(SRC)) { console.log("bus times: no data, skipped"); process.exit(0); }
const d = JSON.parse(gunzipSync(readFileSync(SRC)).toString("utf8"));
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
let n = 0;
// e: "route|final stop" of the trips that end at this stop, so a journey to a terminus can be found
const ends = d.ends ?? {};
for (const id of new Set([...Object.keys(d.stops), ...Object.keys(ends)])) {
  const rows = d.stops[id] ?? [];
  const used = new Set(rows.flatMap((r) => Object.keys(r[4])));
  const svc = Object.fromEntries([...used].map((k) => [k, d.svc[k]]));
  writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ d0: d.d0, svc, r: rows, ...(ends[id] ? { e: ends[id] } : {}) }));
  n++;
}
console.log(`bus times: ${n} stops written, timetable from ${d.d0} for ${d.days} days`);
