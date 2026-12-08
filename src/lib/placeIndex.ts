import index from "@data/place_index.json";

/**
 * The place index: every official town, village and municipal district in the government-controlled areas,
 * with the names visitors use. One place, one code, every spelling. Built by scripts/data/build_place_index.py
 * from the Statistical Service's code list. Nothing on screen reads it yet (step 1 of the geography plan,
 * 8 Dec 2026): search, the planner and Aphrodite join in later steps.
 */
export interface IndexPlace {
  /** the Statistical Service's eight-digit code */
  c: string;
  /** the name we show: the one visitors know (Limassol, Paphos, Ayia Napa), never relabelled to the official spelling */
  n: string;
  /** the official English name */
  o: string;
  /** district: Nicosia, Limassol, Larnaca, Paphos or Famagusta */
  d: string;
  t: "seat" | "district" | "community";
  el?: string;
  /** the municipality it belongs to, in the official spelling */
  m?: string;
  /** partly_occupied, buffer_zone or SBA, as flagged in the research */
  f?: string;
  a: string[];
  /** a centre worked out from our own pins: for distance sums only, never drawn as the place's position */
  e?: [number, number];
}
type Index = { checked: string; source: { t: string; u: string }; places: IndexPlace[]; popular: { n: string; in: string; k: string; unsure?: boolean }[]; names: Record<string, string[]>; unmapped: Record<string, number> };
const IDX = index as unknown as Index;

export const INDEX_PLACES = IDX.places;
export const INDEX_POPULAR = IDX.popular;
export const INDEX_SOURCE = IDX.source;
const BY_CODE = new Map(IDX.places.map((p) => [p.c, p]));
export const placeByCode = (code: string) => BY_CODE.get(code);

/** A name as the index keys it: no accents, case or punctuation, in Latin or Greek letters. */
export const foldName = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/ς/g, "σ").replace(/[^a-zα-ω ]/g, " ").replace(/\s+/g, " ").trim();
/** Our eight destination areas, as districts, to tell apart villages that share a name. */
const AREA: Record<string, string> = { limassol: "Limassol", nicosia: "Nicosia", paphos: "Paphos", akamas: "Paphos", larnaca: "Larnaca", protaras: "Famagusta", ayianapa: "Famagusta" };

/**
 * The official place a town name on a record means, or null when we cannot tell. A name shared by villages
 * in two districts ("Sotira", "Episkopi") needs the record's area; without one it stays null, never a guess.
 */
export function placeFor(town: string | undefined, area?: string): IndexPlace | null {
  if (!town) return null;
  let codes = IDX.names[foldName(town)] ?? [];
  if (codes.length > 1) { const d = area ? AREA[area] : undefined; codes = d ? codes.filter((c) => BY_CODE.get(c)?.d === d) : []; }
  return codes.length === 1 ? BY_CODE.get(codes[0]) ?? null : null;
}
/** Town names on our records that map to no place yet, with how many records carry each. The reviewed backlog. */
export const INDEX_UNMAPPED = IDX.unmapped;
