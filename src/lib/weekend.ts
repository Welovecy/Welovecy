import { EVENTS, overlaps, weekend, cyToday, DISTRICT_LABEL, type District } from "./events";
import { WINTER, datedWinter, winterDistrict, winterHref } from "./winter";

/**
 * "This weekend": dated things from the events calendar and the checked winter sheet, in one list,
 * so a weekend question has one answer. Long runs (Christmas villages, markets open for weeks) are kept
 * apart, because "on from 1 Dec to 6 Jan" doesn't tell anyone if it's open on Saturday.
 */
export interface WkItem {
  key: string; n: string; town: string; district: District; start: string; end: string;
  line: string; href: string; external: boolean; tag: string; days: string[];
}

const DAY = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
const span = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 864e5;
const TOWN_D: [RegExp, District][] = [[/ayia napa|protaras|paralimni|deryneia|avgorou|sotira/i, "famagusta"]];
const districtOf = (town: string, fallback: District) => TOWN_D.find(([rx]) => rx.test(town))?.[1] ?? fallback;

export function weekendDays(today = cyToday()): string[] {
  const [fri, sun] = weekend(today);
  const out: string[] = [];
  for (let d = fri; d <= sun; d = new Date(Date.parse(d + "T12:00:00Z") + 864e5).toISOString().slice(0, 10)) if (d >= today) out.push(d);
  return out;
}

export function thisWeekend(today = cyToday()) {
  const days = weekendDays(today);
  const from = days[0], to = days[days.length - 1];
  const within = (s: string, e: string) => days.filter((d) => d >= s && d <= e);
  const seen = new Set<string>();
  const items: WkItem[] = [];
  // short, dated things: the winter list already merges our calendar with the winter sheet
  for (const x of datedWinter()) {
    if (x.start > to || x.end < from) continue;
    const key = x.n.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const ev = EVENTS.find((e) => e.id === x.key);
    const w = WINTER.find((i) => i.id === x.key);
    const district = ev?.district ?? (w ? winterDistrict(w) : "all");
    items.push({ ...x, district: districtOf(x.town, district), days: within(x.start, x.end) });
  }
  for (const e of EVENTS) {
    if (!overlaps(e, from, to) || seen.has(e.name.toLowerCase()) || span(e.start!, e.end || e.start!) > 10) continue;
    seen.add(e.name.toLowerCase());
    items.push({ key: e.id, n: e.name, town: e.town, district: e.district, start: e.start!, end: e.end || e.start!, line: e.time ?? "", href: `/explore/events#${e.id}`, external: false, tag: "Event", days: within(e.start!, e.end || e.start!) });
  }
  items.sort((a, b) => a.days[0].localeCompare(b.days[0]) || a.n.localeCompare(b.n));

  // long runs open over the weekend
  const runs: WkItem[] = [];
  for (const w of WINTER) {
    if (!w.start || w.start > to || (w.end || w.start) < from || span(w.start, w.end || w.start) <= 10) continue;
    if (seen.has(w.n.toLowerCase())) continue;
    seen.add(w.n.toLowerCase());
    const h = winterHref(w);
    runs.push({ key: w.id, n: w.n, town: w.town, district: districtOf(w.town, winterDistrict(w)), start: w.start, end: w.end || w.start, line: w.times.join(", "), href: h.href, external: h.external, tag: w.cat === "christmas" ? "Christmas" : "On now", days: within(w.start, w.end || w.start) });
  }
  for (const e of EVENTS) {
    if (!overlaps(e, from, to) || seen.has(e.name.toLowerCase())) continue;
    seen.add(e.name.toLowerCase());
    runs.push({ key: e.id, n: e.name, town: e.town, district: e.district, start: e.start!, end: e.end || e.start!, line: e.time ?? e.recurrence ?? "", href: `/explore/events#${e.id}`, external: false, tag: "On now", days: within(e.start!, e.end || e.start!) });
  }
  runs.sort((a, b) => a.n.localeCompare(b.n));
  return { days, items, runs };
}

export const dayName = DAY;
export const districtName = (d: District) => (d === "all" ? "Island-wide" : DISTRICT_LABEL[d]);

/** A ready-to-paste post for the Facebook group: a few dated things and the link. */
export function weekendPost(w: ReturnType<typeof thisWeekend>, url: string): string {
  const head = `This weekend in Cyprus (${w.days.map((d) => DAY(d).slice(0, 3)).join(", ")}):`;
  const lines = w.items.slice(0, 6).map((x) => `• ${x.n}, ${x.town} (${x.days.map((d) => DAY(d).slice(0, 3)).join(" and ")})`);
  const more = w.items.length > 6 || w.runs.length ? `Plus ${w.items.length > 6 ? `${w.items.length - 6} more and ` : ""}${w.runs.length} Christmas villages and markets open.` : "";
  return [head, ...lines, more, `Times, places and how to get there: ${url}`].filter(Boolean).join("\n");
}
