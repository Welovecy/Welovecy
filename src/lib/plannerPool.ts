import { PLACES, PLACE_BEACH, POIS, listingHref, placeHref } from "@/lib/data";
import { isIndoor } from "@/lib/indoor";
import { parseHours } from "@/lib/openNow";
import type { PlanKind, PlanPlace } from "@/lib/planner";
import type { Poi } from "@/lib/types";

/** The places the day planner can choose from, with the few flags its rules need. Built once per release from the records we already keep. */

const SKIP_CATS = new Set(["Shopping centre", "Cinema", "Theatre", "Marina", "Marina and event centre", "Event venue", "Tourist information", "Dive centre", "Wreck dive", "Ski area", "Forest station", "Water sports and diving"]);
const FREE_CATS = new Set(["Waterfall", "Sculpture park", "Cave chapel", "Forest valley"]);
const BIG_DAY = new Set(["Waterpark", "Zoo", "Animal park", "Farm"]);
const SEASONAL = /waterpark|aquamania|dancing waters/i;
const FOOD = /halloumi|sweet|loukoumi|wine|olive|pasta|honey|bee|delicac|cook/i;

function fromPoi(r: Poi): PlanPlace | null {
  if (!r.ll || r.notice || r.sea) return null;
  const base = { i: r.i, n: r.n, ll: r.ll, t: r.tw && r.tw !== "Not specified" ? r.tw : "", d: r.d, h: listingHref(r.i) };
  const f = (g: PlanKind, c: string, m: number, flags: Partial<PlanPlace> = {}): PlanPlace => {
    const out: PlanPlace = { ...base, g, c, m };
    for (const [k, v] of Object.entries(flags)) if (v) (out as unknown as Record<string, unknown>)[k] = v;
    if (r.free) out.free = 1;
    if (r.hrs) { out.hrs = 1; const ho = parseHours(r.hrs); if (ho) out.ho = ho; }
    return out;
  };
  const fac = r.fac ?? [], cat = r.cat ?? "";
  if (r.k === "beach") return f("beach", "Beach", 150, { free: 1, kids: fac.includes("Playground") || fac.includes("Lifeguards") ? 1 : undefined, lg: fac.includes("Lifeguards") ? 1 : undefined, acc: fac.includes("Wheelchair accessible") || fac.includes("Seatrac") ? 1 : undefined });
  if (r.maker) return f("maker", cat, 60, { food: FOOD.test(cat) ? 1 : undefined, call: 1 });
  if (r.golf) return f("golf", cat, 240, { adult: 1 });
  if (r.th === "boats") return f("boat", cat, 240, { kids: 1, season: 1 });
  if (r.th === "wellness") return f("spa", cat, 180, { indoor: 1, adult: 1 });
  if (r.th === "adventure" || r.th === "riding") return f("adventure", cat, 150, { kids: 1 });
  if (r.th === "stars") return f("stars", cat, 120);
  if (r.th === "family") return f("family", cat, 120, { indoor: 1, kids: 1 });
  if (SKIP_CATS.has(cat)) return null;
  if (r.k === "nature") {
    const m = /(\d+(?:\.\d+)?)\s*h/.exec(r.time ?? "");
    return f("trail", cat || "Nature trail", m ? Math.round(Number(m[1]) * 60) : 120, { free: 1, grade: r.grade, len: r.len });
  }
  const seasonal = SEASONAL.test(r.n) || cat === "Waterpark" ? 1 : undefined;
  if (r.k === "family") return f("family", cat || "Family day out", BIG_DAY.has(cat) || seasonal ? 180 : 90, { indoor: isIndoor(cat) ? 1 : undefined, kids: 1, season: seasonal });
  if (r.k === "sight") return f(isIndoor(cat) ? "museum" : "sight", cat || "Sight", 60, { indoor: isIndoor(cat) ? 1 : undefined, free: FREE_CATS.has(cat) ? 1 : undefined, season: seasonal });
  return null;
}

let pool: PlanPlace[] | null = null;
/** The places the day planner can choose from. Built once; the planner page and Aphrodite read the same list. */
export function planPool(): PlanPlace[] {
  if (pool) return pool;

  const out: PlanPlace[] = [];
  // p35 is the Thalassa Museum a second time; the attraction record carries its hours
  for (const r of POIS) { if (r.i === "p35") continue; const p = fromPoi(r); if (p) out.push(p); }
  for (const p of PLACES) {
    if (!p.ll || PLACE_BEACH.has(p.slug) || p.cat === "Beach" || p.cat === "Waterpark") continue;
    const g: PlanKind = /winer/i.test(p.cat) ? "winery" : /village/i.test(p.cat) ? "village" : "sight";
    const x: PlanPlace = { i: `pl-${p.slug}`, n: p.name, g, c: p.cat, ll: p.ll, t: "", d: p.dest, h: placeHref(p.slug), m: g === "sight" ? 75 : 90 };
    if (g === "winery") { x.food = 1; x.adult = 1; }
    // open ground with no gate: a park, a bay, a gorge, a harbour
    if (/forest park|^bay$|gorge|harbour|nature/i.test(p.cat)) x.free = 1;
    // what the place page already says, from its sources: confirmed rows only, never a guess
    const row = (re: RegExp) => p.practical.find(([k, , unconfirmed]) => re.test(k) && !unconfirmed)?.[1];
    const hours = row(/^opening hours/i), entry = row(/^(admission|entry)/i);
    if (hours && /^open (area|village)/i.test(hours)) x.free = 1;
    else if (hours) { x.hrs = 1; const ho = parseHours(hours); if (ho) x.ho = ho; }
    if (entry && /^free\b/i.test(entry)) x.free = 1;
    else if (entry && /€/.test(entry)) delete x.free; // a ticket at the gate, whatever the ground around it
    out.push(x);
  }
  return (pool = out);
}
