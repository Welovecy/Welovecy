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
/** A name visitors use that is not an official unit (Protaras, Coral Bay, Latchi), and the official place it lies in. */
export interface IndexPopular { n: string; in: string; k: string; d: string; a: string[]; unsure?: boolean }
type Index = { checked: string; source: { t: string; u: string }; places: IndexPlace[]; popular: IndexPopular[]; names: Record<string, string[]>; unmapped: Record<string, number> };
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

const POPULAR_BY = new Map<string, IndexPopular>();
for (const p of IDX.popular) for (const sp of [p.n, ...p.a]) POPULAR_BY.set(foldName(sp), p);
/** The names we show for municipalities, where the official spelling is not the one people know. */
const MUNI_SHOWN: Record<string, string> = { Lefkosia: "Nicosia", Lemesos: "Limassol", Larnaka: "Larnaca", Pafos: "Paphos", "Agia Napa": "Ayia Napa", "Poli Chrysochous": "Polis Chrysochous", "Lakatameia": "Lakatamia", "Paralimni - Deryneia": "Paralimni-Deryneia", "Dromolaxia - Meneou": "Dromolaxia-Meneou", "Notia Lefkosia - Idalion": "South Nicosia-Idalion", "Lakkia (Latsia) - Geri": "Latsia-Geri" };
export const muniShown = (m: string) => MUNI_SHOWN[m] ?? m;

/**
 * A place as a visitor names it. A resort keeps its own name and its own spellings: "Protaras" is Protaras,
 * not Paralimni, even though that is where it officially lies. `words` are every way the name is written.
 */
export interface NameGroup { n: string; el?: string; words: string[]; popular?: IndexPopular; place: IndexPlace }
export function nameGroup(town: string | undefined, area?: string): NameGroup | null {
  if (!town) return null;
  const pop = POPULAR_BY.get(foldName(town));
  if (pop) { const place = BY_CODE.get(pop.in); return place ? { n: pop.n, el: pop.a.find((x) => /[α-ω]/i.test(x)), words: [pop.n, ...pop.a], popular: pop, place } : null; }
  const place = placeFor(town, area);
  return place ? { n: place.n, el: place.el, words: [place.n, place.o.replace(/\s*\(.*\)$/, ""), ...place.a.filter((x) => !/[()/]/.test(x)), ...(place.el ? [place.el] : [])], place } : null;
}
/** One line that places a name: district, and the municipality or the official place it belongs to. Facts only; an unsure link is left out. */
export function placeLine(g: NameGroup): string {
  const p = g.place;
  if (g.popular) return g.popular.unsure ? `${p.d} district` : `Part of ${p.n}, ${p.d} district`;
  if (p.t === "community") return `${p.d} district`;
  return p.m && muniShown(p.m) !== p.n ? `${muniShown(p.m)} municipality, ${p.d} district` : `${p.d} district`;
}
/** Every name group once: the official places, then the popular names. For the search box's place line. */
export function allNameGroups(): NameGroup[] {
  const out: NameGroup[] = [];
  for (const p of IDX.places) { const shared = (IDX.names[foldName(p.n)] ?? []).length > 1; const g = nameGroup(p.o, shared ? Object.keys(AREA).find((a) => AREA[a] === p.d) : undefined); if (g && g.place.c === p.c) out.push(g); }
  for (const p of IDX.popular) { const g = nameGroup(p.n); if (g) out.push(g); }
  return out;
}
