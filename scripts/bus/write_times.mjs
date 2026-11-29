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
for (const [id, rows] of Object.entries(d.stops)) {
  const used = new Set(rows.flatMap((r) => Object.keys(r[4])));
  const svc = Object.fromEntries([...used].map((k) => [k, d.svc[k]]));
  writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ d0: d.d0, svc, r: rows }));
  n++;
}
console.log(`bus times: ${n} stops written, timetable from ${d.d0} for ${d.days} days`);
