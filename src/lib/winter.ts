import raw from "@data/winter.json";
import { EVENTS, type CyEvent, type District } from "./events";

/** "This winter" items from the research sheet, each checked against its source page (scripts/research/import_winter.py). */
export type WinterCat = "christmas" | "carnival" | "snow" | "walks" | "rain" | "food" | "life";
export interface WinterItem {
  id: string; cat: WinterCat; n: string; town: string; rec: string | null; start: string | null; end: string | null;
  times: string[]; why: string; addr: string | null; src: { t: string; u: string }; checked: string;
}
const W = raw as unknown as { season: [string, string]; items: WinterItem[] };
export const WINTER_SEASON = W.season;
export const WINTER = W.items;

/** Notes the researcher wrote for us rather than for visitors: not shown on the page. */
const BACKROOM = /this guide|published hours to plan|central bank lists|regional board confirms|scheduled activity|part of the \d+|catch a scheduled|planning a stay|individual shops can|calendar gives|illustrates|check each village/i;
export const winterLine = (w: WinterItem) => (w.why && !BACKROOM.test(w.why) ? w.why : "");

/** Where a winter item links: our own page when we have one, otherwise the official source. */
export function winterHref(w: WinterItem): { href: string; external: boolean } {
  if (w.rec?.startsWith("place-")) return { href: `/places/${w.rec.slice(6)}`, external: false };
  if (w.rec) return { href: `/listing/${w.rec}`, external: false };
  return { href: w.src.u, external: true };
}

const TOWN_DISTRICT: [RegExp, District][] = [
  [/nicosia|strovolos|engomi|evrychou|fikardou|kalopanayiotis|kakopetria|kyperounta/i, "nicosia"],
  [/limassol|agros|lofou|letymbou|troodos/i, "limassol"],
  [/larnaca|lefkara|kalavasos|choirokoitia/i, "larnaca"],
  [/paphos|pegeia|peyia|tsada|statos|tala|limnatis|giolou|salamiou|coral bay|kouklia/i, "paphos"],
  [/ayia napa|protaras|paralimni|deryneia|avgorou/i, "famagusta"],
];
export const winterDistrict = (w: WinterItem): District => TOWN_DISTRICT.find(([rx]) => rx.test(w.town))?.[1] ?? "all";

/** One dated thing for "Coming up": events from our calendar and dated winter items, without repeats. */
export interface Dated { key: string; n: string; town: string; start: string; end: string; line: string; href: string; external: boolean; tag: string }
export function datedWinter(): Dated[] {
  const ev: Dated[] = EVENTS.filter((e: CyEvent) => e.start && e.start <= W.season[1] && (e.end || e.start)! >= W.season[0]).map((e) => ({
    key: e.id, n: e.name, town: e.town, start: e.start!, end: e.end || e.start!, line: e.time ?? "", href: `/explore/events#${e.id}`, external: false,
    tag: e.type === "christmas" ? "Christmas" : e.type === "sport" ? "Sport" : e.type === "music" ? "Music" : "Event",
  }));
  const seen = new Set(ev.map((e) => e.n.toLowerCase()));
  const it: Dated[] = WINTER.filter((w) => w.start && !/christmas village$/i.test(w.n) && !/daily opening across/i.test(w.n) && !seen.has(w.n.toLowerCase())).map((w) => {
    const h = winterHref(w);
    return {
      key: w.id, n: w.n.replace(/: bank holiday$/, ""), town: w.town === "Republic-wide" ? "Everywhere" : w.town, start: w.start!, end: w.end || w.start!,
      line: w.times.join(", "), href: h.href, external: h.external,
      tag: w.cat === "life" ? "Holiday" : w.cat === "food" ? "Food" : w.cat === "carnival" ? "Carnival" : "Christmas",
    };
  });
  // Long runs (the Christmas villages) have their own section; Coming up is for things on a day or a few days.
  const span = (x: Dated) => (Date.parse(x.end) - Date.parse(x.start)) / 864e5;
  return [...ev, ...it].filter((x) => span(x) <= 10).sort((a, b) => a.start.localeCompare(b.start) || a.n.localeCompare(b.n));
}
