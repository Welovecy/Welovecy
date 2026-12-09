/**
 * "Ask anywhere": the search box recognises a handful of everyday questions and answers them from our own
 * data, with no call to the AI. Anything else that reads like a question is offered to Aphrodite.
 * Pure text rules, so they run in the browser as the visitor types, and a test pins them down.
 */
export type Intent =
  | { k: "bus"; to?: string }
  | { k: "pharmacy" }
  | { k: "fuel" }
  | { k: "flight"; q: string }
  | { k: "weekend" }
  | { k: "weather" }
  | { k: "plan" }
  | { k: "festive" }
  | { k: "ask" };

const clean = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9?' ]+/g, " ").replace(/\s+/g, " ").trim();
const FLIGHT_NO = /^[a-z][a-z0-9] ?\d{2,4}$|^\d[a-z] ?\d{2,4}$/; // FR2212, A3 903, W6 4567, 5F 123
const FLIGHT_FILL = /\b(flights?|from|to|is|my|the|on time|ontime|status|delayed|late|landed|arrivals?|departures?|today|tonight|when|does|land|arrive|leave|at|larnaca|paphos|airport)\b/g;
const QUESTION = /^(how|what|whats|what's|where|when|which|who|why|can|could|is|are|do|does|should|best|plan|recommend|suggest|find me|i want|i need|any|tell me)\b/;

export function intentOf(raw: string): Intent | null {
  const q = clean(raw);
  if (q.length < 3) return null;
  const bare = q.replace(/\?/g, "").trim();
  if (FLIGHT_NO.test(bare)) return { k: "flight", q: bare };
  if (/\bflights?\b|\bis my (plane|flight)\b|\bplane (on time|late|delayed)\b/.test(bare)) return { k: "flight", q: bare.replace(FLIGHT_FILL, " ").replace(/\s+/g, " ").trim() };
  if (/\b(pharmac(y|ies)|chemists?|farmak\w*)\b/.test(bare) && /\b(tonight|now|open|duty|night|late|today|sunday|near)\b/.test(bare) || /^(pharmac(y|ies)|chemists?|duty pharmac(y|ies))$/.test(bare)) return { k: "pharmacy" };
  if (/\b(fuel|petrol|diesel|unleaded)\b/.test(bare) && !/\bstation\b.*\bnear\b/.test(bare)) return { k: "fuel" };
  if (/\b(bus|buses)\b/.test(bare) && !/\bbus stops?\b/.test(bare)) {
    const m = bare.match(/\bto (?:the )?([a-z' ]{3,40})$/);
    const to = m?.[1].replace(/\b(please|now|today|tonight|tomorrow)\b/g, "").trim();
    return to ? { k: "bus", to } : { k: "bus" };
  }
  if (/\b(christmas|xmas|new years?|new year's|nye|festive|boxing day)\b/.test(bare) && /\b(hotels?|dinners?|lunch(es)?|buffets?|galas?|brunch|meals?|offers?|packages?|menus?|eve|stays?|eat|party|parties)\b/.test(bare) && !/\b(markets?|villages?)\b/.test(bare)) return { k: "festive" };
  if (/\b(this weekend|weekend|whats on|what's on|what is on|events?|things on)\b/.test(bare)) return { k: "weekend" };
  if (/\b(weather|forecast)\b/.test(bare)) return { k: "weather" };
  if (/\bplan (my|a|the|our) day\b|\bwhat (shall|should|can|to) (we |i )?do\b|\bthings to do\b|\bday out\b|\bideas for today\b/.test(bare)) return { k: "plan" };
  if (q.includes("?") || (QUESTION.test(bare) && bare.split(" ").length >= 3)) return { k: "ask" };
  return null;
}

/** The four towns the intercity planner knows ("Going to another town?" on /buses). */
export const BUS_TOWNS = ["larnaca", "nicosia", "limassol", "paphos"];

/** What /answers.json carries: tonight's duty pharmacies by district, this week's fuel, this weekend's events. */
export interface Answers {
  day: string; dayText: string; hours: string;
  duty: Record<string, { name: string; list: { town: string; addr: string; ph?: string }[] }>;
  fuel: { date: string; u95: number; diesel: number; u95Prev?: number; dieselPrev?: number } | null;
  weekend: { from: string; to: string; list: { id: string; name: string; when: string; town: string }[]; more: number };
}

/** The rota district for where someone is staying: by area when we know it, otherwise by the pin. */
export function districtOf(area: string | undefined, ll: [number, number] | undefined): string | null {
  const by: Record<string, string> = { ayianapa: "famagusta", protaras: "famagusta", larnaca: "larnaca", limassol: "limassol", paphos: "paphos", akamas: "paphos", nicosia: "nicosia" };
  if (area && by[area]) return by[area];
  if (!ll) return null;
  const [lat, lng] = ll;
  if (lng >= 33.87) return "famagusta";
  if (lng < 32.72) return "paphos";
  if (lat >= 35.03 && lng > 32.95) return "nicosia";
  if (lng < 33.42) return "limassol";
  return "larnaca";
}
