import "server-only";
import { POIS, getPlace, listingHref, photoFor, placeForPoi, placeHref } from "./data";
import { kidsAnswer, hasLifeguards } from "./beachNotes";
import type { Poi } from "./types";

/** Beach lists people search for: Blue Flag, good for families, and by area (only areas with 5 or more). */

export const AREA_NAME: Record<string, string> = { ayianapa: "Ayia Napa", protaras: "Protaras", larnaca: "Larnaca", limassol: "Limassol", paphos: "Paphos", akamas: "Akamas and Latchi", nicosia: "Kato Pyrgos and Pachyammos" };
const ORDER = ["ayianapa", "protaras", "larnaca", "limassol", "paphos", "akamas", "nicosia"];

export const BEACHES: Poi[] = POIS.filter((r) => r.k === "beach" && r.ll);
export const MIN_AREA = 5;
export const beachAreas = () => ORDER.filter((d) => AREA_NAME[d] && BEACHES.filter((r) => r.d === d).length >= MIN_AREA);
export const blueFlag = () => BEACHES.filter((r) => r.bf);
export const forFamilies = () => BEACHES.filter((r) => kidsAnswer(r).verdict === "good");
export const inArea = (d: string) => BEACHES.filter((r) => r.d === d);

export interface BeachRow { i: string; href: string; n: string; sub: string; img?: string; alt?: string; caps: string[]; kids: string; d: string }

/** Wikimedia thumbnails come in set widths; ask for a small one for list rows. */
function thumb(u: string) {
  if (/\/\d+px-/.test(u)) return u.replace(/\/\d+px-/, "/200px-");
  if (u.startsWith("/img/own/")) return u.replace(/\.jpg$/, "-900.jpg");
  if (u.startsWith("/api/cimg/")) return `${u}?w=200`;
  return u;
}

export function rowOf(r: Poi): BeachRow {
  const slug = placeForPoi(r.i);
  const p = slug ? getPlace(slug) : undefined;
  const ph = (p && photoFor(`place-${p.slug}`)) || photoFor(`beach-${r.i}`);
  const k = kidsAnswer(r);
  return {
    i: r.i, d: r.d,
    href: p ? placeHref(p.slug) : listingHref(r.i),
    n: p ? p.name : r.n,
    sub: [r.tw && r.tw !== "Not specified" ? r.tw : AREA_NAME[r.d], r.sf].filter(Boolean).join(" · "),
    img: ph ? thumb(ph.u) : undefined, alt: ph?.t,
    caps: [r.bf ? "Blue Flag" : "", hasLifeguards(r) ? "Lifeguards" : ""].filter(Boolean),
    kids: k.label,
  };
}

/** Blue Flag first, then photos, then A to Z: a fixed order, never a ranking. */
export function sortRows(rows: BeachRow[]) {
  return rows.sort((a, b) => Number(b.caps.includes("Blue Flag")) - Number(a.caps.includes("Blue Flag")) || Number(!!b.img) - Number(!!a.img) || a.n.localeCompare(b.n));
}

export function byArea(list: Poi[]) {
  return ORDER.map((d) => ({ d, name: AREA_NAME[d], rows: sortRows(list.filter((r) => r.d === d).map(rowOf)) })).filter((g) => g.rows.length);
}
