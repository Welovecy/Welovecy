/**
 * Search titles and descriptions. Every word comes from our own records (the tourism register,
 * the beach list, the place guide), so each page says what it is and where it is.
 */
import { getDest, isStay, POIS, townOf } from "./data";
import { km, walkMinutes, WALK_MAX_KM, driveMinutes } from "./geo";
import { stars } from "./text";
import { parseHours, type Hours } from "./openNow";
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

/** The first phone number on the record: the register's field sometimes carries a second number or a person's first name. */
export const firstPhone = (b: Business) => (/\+?\d[\d ]{6,}\d/.exec(String(b.p ?? "")) ?? [""])[0].trim();
const exactPin = (b: Business) => !!b.ll && !b.pr;

export function bizTitle(b: Business): string {
  // "Vokolida Andros Restaurant, Zygi" rather than "..., restaurant in Zygi"
  const kind = bizKind(b), last = kind.split(" ").pop() ?? "", w = where(b.tw, b.d);
  const base = new RegExp(`\\b${last}\\b`, "i").test(b.n) && !stars(b.c) ? `${b.n}, ${w}` : `${b.n}, ${kind} in ${w}`;
  if (isStay(b)) return base;
  // Search Console, 17 Dec 2026: a restaurant's own name is our most common search, at position 8 to 12 with almost no
  // clicks. People want to ring it or find it, so the title says which of those the page holds, and nothing it does not.
  const tel = firstPhone(b), pin = exactPin(b);
  const ends = tel && pin ? ["phone, address and directions", "phone and directions"] : tel ? ["phone and address"] : pin ? ["address and directions"] : [];
  const place = b.n.toLowerCase().includes(w.toLowerCase()) ? b.n : `${b.n}, ${w}`;
  for (const e of ends) if (`${place}: ${e}`.length <= 60) return `${place}: ${e}`;
  return base;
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
  const tel = firstPhone(b);
  if (tel && !isStay(b)) s += ` Phone ${tel}.`;
  if (registered) s += " Listed in the Deputy Ministry of Tourism register.";
  const sea = isStay(b) && b.ll && !b.pr ? nearestBeach(b.ll) : undefined;
  if (sea) s += ` Nearest beach: ${sea.n}, ${sea.how} (estimate).`;
  return s;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/**
 * Opening hours in one short line for a search result: "Mon to Sat 07:00 to 21:00, Sun 08:00 to 21:00".
 * Only from hours our strict parser can read, with no seasons in them; anything else gives nothing rather than a guess.
 */
export function hoursLine(text: string | undefined): string {
  const h: Hours | null = parseHours(text);
  if (!h || !h.length || h.some((r) => r.from !== undefined || r.to !== undefined || !r.spans.length)) return "";
  return h.map((r) => {
    const d = [...r.days].sort((a, b) => a - b);
    const run = d.every((v, k) => k === 0 || v === d[k - 1] + 1);
    const days = d.length === 7 ? "Every day" : d.length > 2 && run ? `${DAYS[d[0]]} to ${DAYS[d[d.length - 1]]}` : d.map((x) => DAYS[x]).join(", ");
    return `${days} ${r.spans.map(([a, b]) => `${hm(a)} to ${hm(b)}`).join(" and ")}`;
  }).join(", ");
}
/** schema.org opening hours from the same strict reading, for the page's structured data. */
export function hoursSpec(text: string | undefined): object[] | undefined {
  if (!hoursLine(text)) return undefined;
  const FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return parseHours(text)!.flatMap((r) => r.spans.map(([a, b]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: r.days.map((d) => FULL[d]), opens: hm(a), closes: hm(b) })));
}

/** "Lidl - Lakatamia, Odos Axiou 81" as people search for it: "Lidl Lakatamia". The page itself keeps the full name. */
export function marketName(r: Poi): string {
  let n = r.n;
  if (r.a && n.endsWith(`, ${r.a}`)) n = n.slice(0, -r.a.length - 2);
  return n.replace(/\s+-\s+/, " ");
}
const SHARED = (() => { const c = new Map<string, number>(); for (const r of POIS) if (r.k === "market") c.set(marketName(r), (c.get(marketName(r)) ?? 0) + 1); return c; })();
const checked = (d?: string) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");

export function poiTitle(r: Poi): string {
  const w = where(r.tw, r.d);
  if (r.k === "beach") return `${r.n}, ${w}${r.bf ? " (Blue Flag)" : ""}`;
  if (r.k === "pharmacy") return `${r.n}, pharmacy in ${w}`;
  if (r.k === "market") {
    // Search Console, 14 Dec 2026: people search a shop by name and want its hours ("lidl lakatamia opening hours")
    const short = marketName(r), name = (SHARED.get(short) ?? 0) > 1 && r.a ? `${short}, ${r.a}` : short;
    const place = name.toLowerCase().includes(w.toLowerCase()) ? name : `${name}, ${w}`;
    const full = `${place}: ${hoursLine(r.hrs) ? "opening hours, address and directions" : r.ph ? "address, phone and directions" : "address and directions"}`;
    // Google cuts a title at about 60 characters, so a long name gets the short ending
    return full.length <= 60 ? full : `${place}: ${hoursLine(r.hrs) ? "opening hours" : "address and directions"}`;
  }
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
  if (r.k === "market") {
    const hrs = hoursLine(r.hrs), tel = r.ph && /^\d{8}$/.test(String(r.ph)) ? ` Phone ${r.ph}.` : "";
    const at = [r.a, w].filter(Boolean).join(", ");
    return `${marketName(r)}${at && !marketName(r).includes(at) ? `, ${at}` : ""}.${hrs ? ` Open ${hrs}${r.sd ? ` (the shop's own page, checked ${checked(r.sd)})` : ""}.` : ""}${tel} Directions and what's around.`;
  }
  if (r.k === "pharmacy" && r.ph && /^\d{8}$/.test(String(r.ph))) return `${r.n}, pharmacy in ${w}. Phone ${r.ph}. Address, directions and tonight's duty pharmacies.`;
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
 * Restaurant, café and bar pages stay out of Google's index when they hold nothing a searcher can act on.
 * Since 17 Dec 2026 a page with a phone number and an exact pin is indexed: Search Console showed these pages were
 * most of what Google shows for us (a venue's own name, position 8 to 12) while we were asking Google to drop them,
 * the same mistake as the supermarkets. Pages with neither hours nor both of those stay quiet, on the site and in Aphrodite.
 */
export const quietBiz = (b: Business) => !isStay(b) && !b.hrs && !(firstPhone(b) && exactPin(b));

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
