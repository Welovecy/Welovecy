import "server-only";
import content from "@data/content.json";
import businessesJson from "@data/businesses.json";
import poisJson from "@data/pois.json";
import attractionsJson from "@data/attractions.json";
import motoringJson from "@data/motoring.json";
import makersJson from "@data/makers.json";
import golfJson from "@data/golf.json";
import activitiesJson from "@data/activities.json";
import boatsJson from "@data/boats.json";
import { DEST_CENTRE as CENTRES } from "./centres";
import imagesJson from "@data/images.json";
import busJson from "@data/bus.json";
import guideJson from "@data/guide.json";
import profilesJson from "@data/profiles.json";
import researchJson from "@data/research.json";
import placeFactsJson from "@data/place_facts.json";
import type {
  BusData, BusRoute, Business, Destination, DestId, Experience, Interest, LL, Maker, Photo, Place, Poi, Profile, Spot, WineRoute,
  Offer,
} from "./types";
import { stars } from "./text";
import { directionsTo, km, searchMaps } from "./geo";

type RawPlace = Omit<Place, "slug" | "ll">;
const raw = content as unknown as {
  DEST: Destination[];
  PLACES: Record<string, RawPlace>;
  EXPERIENCES: Record<string, Omit<Experience, "slug">>;
  BUSINESSES: Record<string, Omit<Maker, "slug">>;
  PLL: Record<string, LL>;
  INTERESTS: Interest[];
};

export const DESTINATIONS: Destination[] = raw.DEST;
export const INTERESTS: Interest[] = raw.INTERESTS;
type GuidePlace = Omit<Place, "why" | "features" | "practical" | "nearby">;
const guide = guideJson as unknown as {
  places: GuidePlace[]; enrich: Record<string, Partial<Place>>; wineRoutes: WineRoute[]; source: { t: string; date: string };
};
/** Hand-written places, enriched with the visitor guide, then the guide's own new places. */
const PLACES_BASE: Place[] = [
  ...Object.entries(raw.PLACES).map(([slug, p]) => ({ ...p, slug, ll: raw.PLL[slug], ...(guide.enrich[slug] ?? {}) } as Place)),
  ...guide.places.map((g) => ({
    ...g, why: "", features: [],
    practical: [["Location", g.loc ?? "", false], ["Opening hours", "Check before you go.", true]] as Place["practical"],
  } as Place)),
];
/**
 * Checked facts for place pages (data/place_facts.json): hours, fees, access and how long to allow,
 * each from its official source. Rows replace the same label; once a place has checked facts,
 * any row still marked "not yet verified" is dropped rather than shown.
 */
type PlaceFacts = { why?: string; features?: string[]; practical?: Place["practical"]; sources?: Place["sources"]; offers?: Offer[] };
const FACTS = (placeFactsJson as unknown as { places: Record<string, PlaceFacts> }).places;
export const PLACES: Place[] = PLACES_BASE.map((p) => {
  const f = FACTS[p.slug];
  if (!f) return p;
  const rows = new Map(p.practical.filter(([, , unverified]) => !unverified).map((r) => [r[0], r] as const));
  for (const r of f.practical ?? []) rows.set(r[0], r);
  const sources = [...p.sources];
  for (const x of f.sources ?? []) if (!sources.some((y) => y.u === x.u)) sources.push(x);
  return { ...p, why: f.why ?? p.why, features: f.features ?? p.features, practical: [...rows.values()], sources, ...(f.offers ? { offers: f.offers } : {}) };
});
export const WINE_ROUTES = guide.wineRoutes;
export const GUIDE_SOURCE = guide.source;
export const PROFILES = (profilesJson as unknown as { profiles: Record<string, Profile> }).profiles;
export const getProfile = (dest: string) => PROFILES[dest];
export const getLocality = (dest: string, slug: string) => PROFILES[dest]?.localities.find((l) => l.slug === slug);
export const EXPERIENCES: Experience[] = Object.entries(raw.EXPERIENCES).map(([slug, e]) => ({ ...e, slug }));
// sample entries are placeholders for layout work: never shown to visitors
export const MAKERS: Maker[] = Object.entries(raw.BUSINESSES).filter(([, b]) => !(b as { sample?: boolean }).sample).map(([slug, b]) => ({ ...b, slug }));
export const BUSINESSES = businessesJson as unknown as Business[];
/** Attractions: museums, family days out, venues. Each is pinned to its visitor entrance where mapped. */
const ATTRACTIONS = (attractionsJson as unknown as { checked: string; items: (Poi & { inside: string[] })[] }).items;
const nearestArea = (ll: LL): DestId => {
  let best: DestId = "ayianapa", bd = Infinity;
  for (const [k, c] of Object.entries(CENTRES) as [DestId, LL][]) { const d = km(ll, c); if (d < bd) { bd = d; best = k; } }
  return best;
};
export const POIS = [
  ...(poisJson as unknown as Poi[]),
  ...ATTRACTIONS.map((a) => ({ ...a, d: a.d ?? nearestArea(a.ll!), sd: (attractionsJson as { checked: string }).checked })),
  ...((golfJson as unknown as { checked: string; items: Poi[] }).items.map((m) => ({ ...m, d: m.d ?? nearestArea(m.ll!), sd: (golfJson as { checked: string }).checked }))),
  ...((activitiesJson as unknown as { checked: string; items: Poi[] }).items.map((m) => ({ ...m, d: m.d ?? nearestArea(m.ll!), sd: (activitiesJson as { checked: string }).checked }))),
  ...((boatsJson as unknown as { checked: string; items: Poi[] }).items.map((m) => ({ ...m, d: m.d ?? nearestArea(m.ll!), sd: (boatsJson as { checked: string }).checked }))),
  ...((makersJson as unknown as { checked: string; items: Poi[] }).items.map((m) => ({ ...m, d: m.d ?? nearestArea(m.ll!), sd: (makersJson as { checked: string }).checked }))),
  ...((motoringJson as unknown as { checked: string; items: Poi[] }).items.map((m) => ({ ...m, d: nearestArea(m.ll!), sd: (motoringJson as { checked: string }).checked }))),
] as Poi[];
// Facts from operators' own pages added to records we already have (data/activities.json "patches").
for (const pt of (activitiesJson as unknown as { patches: (Partial<Poi> & { i: string })[] }).patches ?? []) {
  const r = POIS.find((x) => x.i === pt.i);
  if (!r) continue;
  const { i: _i, srcs, ...rest } = pt;
  Object.assign(r, rest, { srcs: [...(r.srcs ?? []), ...(srcs ?? []).filter((s) => !(r.srcs ?? []).some((y) => y.u === s.u))] });
}
// Venues inside an attraction take the attraction's pin when theirs is rough or missing.
{
  const byId = new Map((businessesJson as unknown as Business[]).map((b) => [b.i, b]));
  for (const a of ATTRACTIONS) for (const id of a.inside ?? []) {
    const b = byId.get(id);
    if (!b) continue;
    b.at = a.i;
    if (!b.ll || b.pr || b.ls === "ov" && km(b.ll, a.ll!) > 1.5) { b.ll = a.ll; delete b.pr; delete b.ls; }
  }
}
export const IMAGES = imagesJson as unknown as Record<string, Photo>;
/** Operator names in the source use a long dash ("Cyprus Public Transport — Nicosia"); we show "Cyprus Public Transport (Nicosia)". */
const opName = (op: string) => op.replace(/\s+—\s+(.+)$/, " ($1)");
export const BUS: BusData = (() => {
  const raw = busJson as unknown as BusData;
  return {
    ...raw,
    routes: Object.fromEntries(Object.entries(raw.routes).map(([k, r]) => [k, { ...r, op: opName(r.op) }])),
    ops: Object.fromEntries(Object.entries(raw.ops).map(([k, v]) => [opName(k), v])),
    airport: raw.airport.map((s) => ({ ...s, op: opName(s.op), route: s.route.replace(/\s+—\s+/g, " to ") })),
  };
})();
const busStopBy = new Map(BUS.stops.map((s) => [s.i, s]));
export const getBusStop = (id: string) => busStopBy.get(id);
export const busRoutesAt = (keys: string[]): BusRoute[] =>
  keys.map((k) => BUS.routes[k]).filter(Boolean).sort((a, b) => a.r.localeCompare(b.r, "en", { numeric: true }));
export const busStopHref = (id: string) => `/buses/stop/${id}`;
const routeList = (keys: string[]) => [...new Set(busRoutesAt(keys).map((r) => r.r))];

/** Our hand-written beach pages absorb the matching official beach record (within 350 m). */
export const PLACE_BEACH = new Map<string, Poi>();
const POI_PLACE = new Map<string, string>();
for (const p of PLACES) {
  if (!p.ll || p.cat !== "Beach") continue;
  let best: Poi | undefined, bd = 0.35;
  for (const r of POIS) {
    if (r.k !== "beach" || !r.ll) continue;
    const d = km(p.ll, r.ll);
    if (d < bd) { bd = d; best = r; }
  }
  if (best) { PLACE_BEACH.set(p.slug, best); POI_PLACE.set(best.i, p.slug); }
}
for (const r of POIS) {
  if ((r.k !== "sight" && r.k !== "family") || !r.ll || POI_PLACE.has(r.i)) continue;
  const p = PLACES.find((x) => x.ll && placeKind(x) !== "beach" && km(x.ll, r.ll!) < 0.12);
  if (p) POI_PLACE.set(r.i, p.slug);
}
/** Walks, museums and offices that belong to a place page (attractions with a "place" link). */
export const linkedToPlace = (slug: string) => POIS.filter((r) => r.place === slug);
export const MAKERS_LIST = POIS.filter((r) => r.maker);
export const GOLF_LIST = POIS.filter((r) => r.golf);
export const ADVENTURE_LIST = POIS.filter((r) => r.th === "adventure");
export const RIDING_LIST = POIS.filter((r) => r.th === "riding");
export const WELLNESS_LIST = POIS.filter((r) => r.th === "wellness");
/** Indoor fun for families: release-4 records plus the indoor play, bowling, trampoline and escape room attractions. */
const FAMILY_CATS = new Set(["Indoor play", "Bowling", "Trampoline park", "Escape rooms", "Indoor attraction"]);
export const INDOOR_FUN_LIST = POIS.filter((r) => r.th === "family" || (FAMILY_CATS.has(r.cat ?? "") && r.th !== "stars"));
export const STARS_LIST = POIS.filter((r) => r.th === "stars");
/** Boat trips by departure harbour (data/boats.json). Ayia Napa is our partner's only, so none of these sail from there. */
export const BOATS_LIST = POIS.filter((r) => r.th === "boats");
/** Hub page for a themed record (makers, golf, adventure, riding, spa days). */
export const hubFor = (r: { maker?: boolean; golf?: boolean; th?: string }): [string, string] | undefined =>
  r.maker ? ["Made in the village", "/makers"] : r.golf ? ["Golf", "/golf"] : r.th === "adventure" ? ["Adventure parks", "/adventure"] : r.th === "riding" ? ["Horse riding", "/horse-riding"] : r.th === "wellness" ? ["Spa days", "/spa-days"] : r.th === "boats" ? ["Boat trips", "/boat-trips"] : r.th === "stars" ? ["Stargazing", "/stargazing"] : r.th === "family" ? ["Indoor fun", "/indoor-fun"] : undefined;
/** The place page that stands in for this record, if any. */
export const placeForPoi = (id: string) => POI_PLACE.get(id);

const destBy = new Map(DESTINATIONS.map((d) => [d.id, d]));
/* Research overlay: opening hours and closure notices checked against their source pages (scripts/research/import_research.py).
   Keys are record ids: place-<slug> for places, the POI or business id otherwise. */
{
  type Fact = { t: string; src: { t: string; u: string }; sd: string };
  const R = researchJson as unknown as { hours: Record<string, Fact>; notices: Record<string, Fact>; venues?: Record<string, { w?: string; wt?: string; cz?: string[]; hrs?: string; season?: string; label?: string; winter?: { open: boolean; t: string }; pause?: { to: string; t: string; label: string } }> };
  const poi = new Map(POIS.map((p) => [p.i, p]));
  const biz = new Map(BUSINESSES.map((b) => [b.i, b]));
  const place = new Map(PLACES.map((p) => [`place-${p.slug}`, p]));
  for (const [id, f] of Object.entries(R.hours)) {
    const pl = place.get(id), r = poi.get(id), b = biz.get(id);
    if (pl) {
      const i = pl.practical.findIndex(([l]) => l === "Opening hours");
      const row: Place["practical"][number] = ["Opening hours", `${f.t}. Hours can change, so check before you go.`, false];
      if (i >= 0) pl.practical[i] = row; else pl.practical.push(row);
      if (!pl.sources.some((x) => x.u === f.src.u)) pl.sources = [...pl.sources, f.src];
    } else if (r) {
      r.hrs = f.t; r.hsrc = f.src;
    } else if (b) b.hrs = `${f.t} (${f.src.t.split(":")[0]})`;
  }
  /* Venue research (scripts/research/import_venues.py): a venue's own page, and hours or a season only where its page states them.
     Fills blanks only: a field the register or the owner already gave us is never replaced. */
  for (const [id, v] of Object.entries(R.venues ?? {})) {
    const b = biz.get(id);
    if (!b) continue;
    if (!b.w && v.w) b.w = v.w;
    if (!b.cz?.length && v.cz?.length) b.cz = v.cz as Business["cz"];
    if (v.winter) b.winter = v.winter;
    const own = `its own ${v.wt === "website" ? "website" : "page"}`;
    // a break we were told about ("closed for holidays until the 25th") leads while it lasts, and is never read as open
    const paused = v.pause && new Date().toISOString().slice(0, 10) <= v.pause.to;
    if (!b.hrs && paused) b.hrs = `${v.pause!.t} (${v.pause!.label})`;
    else if (!b.hrs && (v.hrs || v.season)) b.hrs = `${v.hrs ?? v.season} (${v.label ?? own})`;
  }
  for (const [id, f] of Object.entries(R.notices)) {
    const pl = place.get(id), r = poi.get(id);
    if (pl) pl.notice = { t: f.t, src: f.src };
    else if (r) { r.notice = f.t; r.nsrc = f.src; }
  }
}
const placeBy = new Map(PLACES.map((p) => [p.slug, p]));
const bizBy = new Map(BUSINESSES.map((b) => [b.i, b]));
const poiBy = new Map(POIS.map((p) => [p.i, p]));

export const getDest = (id: string) => destBy.get(id as DestId);
export const getPlace = (slug: string) => placeBy.get(slug);
export const getBusiness = (id: string) => bizBy.get(id);
export const getPoi = (id: string) => poiBy.get(id);
export const getExperience = (slug: string) => EXPERIENCES.find((e) => e.slug === slug);
export const getMaker = (slug: string) => MAKERS.find((m) => m.slug === slug);
export const getInterest = (id: string) => INTERESTS.find((i) => i.id === id);

export { DEST_CENTRE } from "./centres";
import { DEST_CENTRE } from "./centres";

export const isStay = (b: Business) => b.g === "hotel" || b.g === "apart";
export const townOf = (tw: string | undefined, d: DestId) =>
  !tw || tw === "Not specified" ? getDest(d)?.name ?? "" : tw;

export function placeKind(p: Place): "beach" | "family" | "sight" {
  if (p.cat === "Beach") return "beach";
  if (p.cat === "Waterpark") return "family";
  return "sight";
}

export function poiSub(r: Poi): string {
  if (r.k === "beach") {
    const b: string[] = [];
    if (r.bf) b.push("Blue Flag");
    if (r.sf) b.push(r.sf);
    return b.length ? b.join(" · ") : "Beach";
  }
  if (r.k === "health") return r.ft || "Medical";
  if (r.k === "market") return r.ch || "Supermarket";
  if (r.k === "pharmacy") return "Pharmacy";
  if (r.cat) return r.cat;
  if (r.k === "family") return "Family day out";
  return "Sight";
}

export function bizSub(b: Business): string {
  return [b.l, stars(b.c), townOf(b.tw, b.d)].filter(Boolean).join(" · ");
}

export function poiDirections(r: Poi): string {
  if (r.ll && r.pr !== "approx") return directionsTo(r.ll);
  return searchMaps(`${r.a || r.n}, ${r.tw || ""}, Cyprus`);
}
export function bizDirections(b: Business): string {
  if (b.ll && !b.pr) return directionsTo(b.ll);
  return searchMaps(`${b.n}, ${b.a || ""}, ${townOf(b.tw, b.d)}, Cyprus`);
}

export const listingHref = (id: string) => `/listing/${encodeURIComponent(id)}`;
export const placeHref = (slug: string) => `/places/${slug}`;

/** Every mapped point, ready for distance work. */
let spotsCache: Spot[] | null = null;
export function spots(): Spot[] {
  if (spotsCache) return spotsCache;
  const out: Spot[] = [];
  for (const p of PLACES) {
    if (!p.ll) continue;
    out.push({ key: `place-${p.slug}`, n: p.name, k: placeKind(p), ll: p.ll, href: placeHref(p.slug), sub: p.cat });
  }
  for (const r of POIS) {
    if (!r.ll || POI_PLACE.has(r.i)) continue;
    out.push({
      key: r.i, n: r.n, k: r.k, ll: r.ll, href: listingHref(r.i), sub: poiSub(r),
      approx: r.pr === "approx" || undefined, dir: poiDirections(r),
    });
  }
  for (const b of BUSINESSES) {
    if (!b.ll) continue;
    const k = isStay(b) ? "stay" : b.g === "night" ? "night" : "eat";
    if (b.vt === "cabaret" || b.pr === "area") continue;
    out.push({ key: b.i, n: b.n, k, ll: b.ll, href: listingHref(b.i), sub: [b.l, stars(b.c)].filter(Boolean).join(" · "), approx: b.pr === "approx" || undefined, dir: bizDirections(b) });
  }
  for (const s of BUS.stops) {
    const rt = routeList(s.rk);
    out.push({ key: s.i, n: s.n, k: "bus", ll: s.ll, href: busStopHref(s.i), sub: `Routes ${rt.join(", ")}`, rt });
  }
  spotsCache = out;
  return out;
}

/** More photos of the same place, in order: images.json keys `<key>.2`, `<key>.3`… (the venue's own, with its permission). */
export function morePhotos(key: string): { u: string; t: string }[] {
  const out: { u: string; t: string }[] = [];
  for (let n = 2; IMAGES[`${key}.${n}`]; n++) out.push({ u: IMAGES[`${key}.${n}`].u, t: IMAGES[`${key}.${n}`].t });
  return out;
}
/** What sits inside a hotel besides its restaurants: its spa, a park in its grounds. */
export const poisIn = (hotelId: string) => POIS.filter((r) => r.biz === hotelId);
export function photoFor(key: string): Photo | undefined {
  if (key === "home-hero" || key === "place-aphrodite-rock") {
    return { u: "/img/aphrodite-rock.jpg", a: "", l: "", t: "Aphrodite's Rock at sunset" };
  }
  return IMAGES[key];
}

export const PLACES_BY_DEST = (id: DestId) => PLACES.filter((p) => p.dest === id);
