/**
 * Search titles and descriptions. Every word comes from our own records (the tourism register,
 * the beach list, the place guide), so each page says what it is and where it is.
 */
import { getDest, isStay, POIS, townOf } from "./data";
import { km, walkMinutes, WALK_MAX_KM, driveMinutes } from "./geo";
import { stars } from "./text";
import type { Business, LL, Place, Poi } from "./types";

const lower = (s: string) => s.replace(/^./, (c) => c.toLowerCase()).replace(/, /g, " and ");
/** Short area names for titles ("Larnaca", not "Larnaca & Villages"). */
const SHORT: Record<string, string> = { ayianapa: "Ayia Napa", protaras: "Protaras", paphos: "Paphos", akamas: "Akamas", limassol: "Limassol", larnaca: "Larnaca", nicosia: "Nicosia", troodos: "Troodos" };
export const areaShort = (d: string) => SHORT[d] ?? getDest(d as never)?.name ?? "";

/** The registered town, or the area when there is no town. */
export function where(town: string | undefined, d: string): string {
  return town && town !== "Not specified" ? town : areaShort(d);
}

/** "4-star hotel" / "hotel apartments" / "taverna" */
export function bizKind(b: Business): string {
  const s = stars(b.c);
  return [s, lower(b.l || (isStay(b) ? "Place to stay" : "Restaurant"))].filter(Boolean).join(" ");
}

export function bizTitle(b: Business): string {
  // "Vokolida Andros Restaurant, Zygi" rather than "..., restaurant in Zygi"
  const kind = bizKind(b), last = kind.split(" ").pop() ?? "";
  return new RegExp(`\\b${last}\\b`, "i").test(b.n) && !stars(b.c) ? `${b.n}, ${where(b.tw, b.d)}` : `${b.n}, ${kind} in ${where(b.tw, b.d)}`;
}

/** The nearest public beach to a point, with an estimated walk or drive. */
export function nearestBeach(ll: LL): { n: string; d: number; how: string } | undefined {
  let best: { n: string; d: number } | undefined;
  for (const r of POIS) {
    if (r.k !== "beach" || !r.ll || r.pr === "approx") continue;
    const d = km(ll, r.ll);
    if (!best || d < best.d) best = { n: r.n, d };
  }
  if (!best || best.d > 15) return undefined;
  const how = best.d <= WALK_MAX_KM ? `about ${walkMinutes(best.d)} min walk` : `about ${driveMinutes(best.d)} min drive`;
  return { ...best, how };
}

/** One plain sentence for a business, used as the search description and the page's opening line. */
export function bizSummary(b: Business): string {
  const kind = bizKind(b);
  const street = b.a ? b.a.replace(/\s*\d{4}\b.*$/, "").replace(/,\s*$/, "") : "";
  const registered = !b.i.startsWith("wlc-") && !b.x && !b.in;
  let s = `${b.n}: ${kind} in ${where(b.tw, b.d)}${street ? `, ${street}` : ""}.`;
  if (registered) s += " Listed in the Deputy Ministry of Tourism register.";
  const sea = isStay(b) && b.ll && !b.pr ? nearestBeach(b.ll) : undefined;
  if (sea) s += ` Nearest beach: ${sea.n}, ${sea.how} (estimate).`;
  return s;
}

export function poiTitle(r: Poi): string {
  const w = where(r.tw, r.d);
  if (r.k === "beach") return `${r.n}, ${w}${r.bf ? " (Blue Flag)" : ""}`;
  if (r.k === "pharmacy") return `${r.n}, pharmacy in ${w}`;
  if (r.k === "market") return r.n.toLowerCase().includes(w.toLowerCase()) ? `${r.n}, supermarket` : `${r.n}, supermarket in ${w}`;
  if (r.k === "health") return `${r.n}, ${w}`;
  return `${r.n}, ${w}`;
}

export function poiSummary(r: Poi): string {
  const w = where(r.tw, r.d);
  if (r.k === "beach") {
    const bits = [r.sf ? lower(r.sf) : "", r.bf ? "Blue Flag 2026" : "", r.fac?.includes("Lifeguards") ? "lifeguards in season" : ""].filter(Boolean);
    return `${r.n} is a public beach in ${w}${bits.length ? `: ${bits.join(", ")}` : ""}. Facilities, water quality, directions and hotels nearby.`;
  }
  if (r.desc) return r.desc;
  return `${r.n} in ${w}. Address, phone, directions and what's around.`;
}

export function placeTitle(p: Place): string {
  const a = areaShort(p.dest);
  return a && !p.name.includes(a) ? `${p.name}, ${a}` : p.name;
}

/**
 * Clinic, petrol station and car hire pages, and "what's around" lists: useful on the site, too alike for search.
 * Supermarkets and pharmacies are NOT quiet (14 Dec 2026): Search Console showed single supermarket pages were our
 * most-shown pages ("lidl lakatamia", 444 showings in 28 days at position 9) while we were asking Google to drop them.
 */
export const quietPoi = (r: Poi) => ["health", "fuel", "carhire"].includes(r.k);
export const QUIET = { index: false, follow: true } as const;
/**
 * Restaurant, café and bar pages with nothing beyond the register entry (no hours yet) stay out of Google's
 * index until we hold more about them: hundreds of near-identical pages make search engines trust the whole site less.
 * They stay on the site, in search and in Aphrodite.
 */
export const quietBiz = (b: Business) => !isStay(b) && !b.hrs;

/** The opening line on the page itself: friendlier than the search description, same facts. */
export function bizLead(b: Business): string {
  const kind = bizKind(b);
  const street = b.a ? b.a.replace(/\s*\d{4}\b.*$/, "").replace(/,\s*$/, "").replace(/^\d+[A-Za-z]?,\s*/, "") : "";
  const plural = /s$/.test(kind);
  let s = `${plural ? "" : /^[aeiou]/i.test(kind) ? "An " : "A "}${plural ? kind.replace(/^./, (c) => c.toUpperCase()) : kind} ${street ? `on ${street}, ` : "in "}${where(b.tw, b.d)}.`;
  const sea = isStay(b) && b.ll && !b.pr ? nearestBeach(b.ll) : undefined;
  if (sea) s += ` ${sea.n} is ${sea.how} away (estimate).`;
  return s;
}
