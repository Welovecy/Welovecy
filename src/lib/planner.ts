/**
 * "What shall we do today?": the day planner's rules. Pure and browser-safe, so a plan is worked out on the
 * phone in a blink, the same way every time, with no AI call. A test pins the guardrails down.
 *
 * Honesty rules (agreed with Dami, 8 Dec 2026): an unknown price is never "free"; drives and visit lengths are
 * estimates and say so; a seasonal place that is shut is never offered; and Protaras and Ayia Napa, which mostly
 * close for the winter, only offer what is open-air there until they reopen in April.
 */
import { todayHours, type Hours } from "./openNow";
import { driveMinutes, km } from "@/lib/geo";
import type { LL } from "@/lib/types";

/** What kind of stop it is, for variety and for matching a mood. */
export type PlanKind = "beach" | "sight" | "museum" | "trail" | "maker" | "family" | "boat" | "spa" | "winery" | "adventure" | "golf" | "village" | "stars";
export interface PlanPlace {
  i: string; n: string; g: PlanKind; c: string; ll: LL; t: string; d: string; h: string;
  /** typical visit in minutes (an estimate by kind of place; trails use their own time) */
  m: number;
  free?: 1; indoor?: 1; kids?: 1; adult?: 1; acc?: 1; lg?: 1; food?: 1; call?: 1; hrs?: 1;
  /** opening hours we could read with confidence, so a day never includes a place that is closed today */
  ho?: Hours;
  /** only runs in the warm months: boats, waterparks, summer shows */
  season?: 1; grade?: number; len?: string;
}
export const WHO = ["Family", "Couple", "Friends", "Solo"] as const;
export const MOOD = ["Relax", "Explore", "Adventure", "Food", "Indoors", "Surprise me"] as const;
export const TIME = ["2 hours", "Half day", "Full day"] as const;
export interface Choice { who: (typeof WHO)[number]; mood: (typeof MOOD)[number]; time: (typeof TIME)[number]; free: boolean; rain: boolean; /** get there by bus, not by car */ bus?: boolean }
export const DEFAULT_CHOICE: Choice = { who: "Couple", mood: "Surprise me", time: "Half day", free: false, rain: false };

/** minutes door to door, how many stops, and the longest first drive worth making */
export const BUDGET: Record<Choice["time"], [number, number, number]> = { "2 hours": [120, 1, 25], "Half day": [300, 2, 45], "Full day": [540, 3, 80] };
const MOODS: Record<string, PlanKind[]> = { Relax: ["beach", "spa", "village"], Explore: ["sight", "museum", "village", "winery", "maker"], Adventure: ["trail", "adventure", "boat"], Food: ["maker", "winery", "village"] };
const WHOFIT: Record<Choice["who"], PlanKind[]> = { Family: ["beach", "family", "adventure", "boat", "trail"], Couple: ["spa", "winery", "village", "beach", "sight"], Friends: ["boat", "adventure", "beach", "winery", "golf"], Solo: ["trail", "sight", "museum", "village", "maker"] };

/** The two resorts that mostly shut for the winter. Open-air places (beaches, trails, open sights) stay on offer. */
export const RESORTS = new Set(["protaras", "ayianapa"]);
export interface Season { winter: boolean; resortsOpen: boolean; /** the moment the day is planned for; without it opening days are not checked */ at?: Date }
/** Winter is November to March. The resorts run from April to October. */
export function seasonOf(month: number): Season {
  return { winter: month >= 11 || month <= 3, resortsOpen: month >= 4 && month <= 10 };
}
const OPEN_AIR = new Set<PlanKind>(["beach", "trail"]);

export const drive = (a: LL, b: LL) => driveMinutes(km(a, b));
/** In winter a beach is a walk and a coffee, not a swim. */
export const visit = (p: PlanPlace, s: Season) => (s.winter && p.g === "beach" ? 75 : p.m);

/** The guardrails: who may be in the pool at all. */
export function eligible(p: PlanPlace, c: Choice, s: Season): boolean {
  if (s.winter && p.season) return false;
  if (p.ho && s.at && todayHours(p.ho, s.at, true)?.length === 0) return false; // closed today
  // the resorts are mostly shut until April: open-air places, and the few whose own hours say they are open today
  const openToday = !!p.ho && !!s.at && (todayHours(p.ho, s.at, true)?.length ?? 0) > 0;
  if (!s.resortsOpen && RESORTS.has(p.d) && !(OPEN_AIR.has(p.g) || (p.free && !p.indoor) || openToday)) return false;
  if ((c.rain || c.mood === "Indoors") && !p.indoor) return false;
  if (c.free && !p.free) return false;
  if (c.who === "Family" && (p.adult || p.grade === 3)) return false;
  if (c.who !== "Family" && p.g === "family" && p.indoor && /play|trampoline|soft/i.test(p.c)) return false; // soft play is for children
  return true;
}
export function score(p: PlanPlace, c: Choice, s: Season, from: LL, rand: () => number): number {
  let v = 0;
  if (c.mood === "Food") v += p.food ? 3 : p.g === "village" ? 1.5 : -2;
  else if (c.mood === "Indoors") v += 3;
  else if (c.mood !== "Surprise me") v += MOODS[c.mood].includes(p.g) ? 3 : -2;
  else v += 1.2;
  if (WHOFIT[c.who].includes(p.g)) v += 1.6;
  if (c.who === "Family" && p.kids) v += 1.4;
  if (s.winter && p.g === "beach") v -= c.mood === "Relax" ? 0.4 : 1.6;
  if (p.hrs) v += 0.6; // we can say when it is open
  return v - drive(from, p.ll) / 22 + rand() * 1.6;
}
export function rng(seed: number) { let x = (seed * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }

export interface Plan { stops: PlanPlace[] }
/** One day: up to the budget's number of stops, no two of the same kind, travel counted, back in time. */
export function makePlan(all: PlanPlace[], c: Choice, s: Season, base: LL, seed: number, avoid: Set<string>): Plan | null {
  const [budget, want, reach] = BUDGET[c.time], rand = rng(seed);
  const pool = all.filter((p) => eligible(p, c, s) && !avoid.has(p.i) && drive(base, p.ll) <= reach);
  const stops: PlanPlace[] = []; let at = base, used = 0;
  for (let n = 0; n < want; n++) {
    const cand = pool.filter((p) => !stops.includes(p) && !stops.some((q) => q.g === p.g) && (n === 0 || drive(at, p.ll) <= 25))
      .map((p) => [score(p, c, s, at, rand), p] as const).sort((a, b) => b[0] - a[0]);
    const pick = cand.slice(0, 12).find(([, p]) => used + drive(at, p.ll) + visit(p, s) + drive(p.ll, base) <= budget + 15);
    if (!pick) break;
    used += drive(at, pick[1].ll) + visit(pick[1], s); at = pick[1].ll; stops.push(pick[1]);
  }
  return stops.length ? { stops } : null;
}
/** The next best place for one stop of a plan, never one already on screen. */
export function swapStop(all: PlanPlace[], plan: Plan, index: number, c: Choice, s: Season, base: LL, seed: number, used: Set<string>): PlanPlace | null {
  const old = plan.stops[index], from = index ? plan.stops[index - 1].ll : base, rand = rng(seed);
  const others = plan.stops.filter((_, k) => k !== index);
  const next = all.filter((p) => eligible(p, c, s) && !used.has(p.i) && !others.some((q) => q.g === p.g) && drive(from, p.ll) <= 30 && Math.abs(visit(p, s) - visit(old, s)) <= 90)
    .map((p) => [score(p, c, s, from, rand), p] as const).sort((a, b) => b[0] - a[0])[0];
  return next ? next[1] : null;
}

export interface Row { at: number; text?: string; p?: PlanPlace; i?: number; drive?: number }
export function timeline(plan: Plan, s: Season, base: LL, baseName: string, start = 10 * 60): { rows: Row[]; total: number; travel: number } {
  let t = start, at = base, travel = 0; const rows: Row[] = [{ at: t, text: `Leave ${baseName}` }];
  plan.stops.forEach((p, i) => { const d = drive(at, p.ll); travel += d; t += d; rows.push({ at: t, p, i, drive: d }); t += visit(p, s); at = p.ll; });
  const back = drive(at, base); travel += back;
  rows.push({ at: t, text: `Head back, about ${dur(back)} by car (estimate)` });
  return { rows, total: t + back - start, travel };
}
export const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export const dur = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`);

/** One honest line on why this stop is in the plan. */
export function why(p: PlanPlace, c: Choice, s: Season): string {
  const out: string[] = [];
  if (p.g === "beach") out.push(s.winter ? "In winter, for the walk and a coffee, not the swim" : "A beach day");
  if (p.kids && c.who === "Family") out.push(p.lg && !s.winter ? "Lifeguards on duty in season" : "Good with children");
  if (p.g === "trail") out.push(`${p.grade === 1 ? "Easy" : p.grade === 2 ? "Moderate" : p.grade === 3 ? "Hard" : "Nature"} trail${p.len ? `, ${p.len}` : ""}`);
  if (p.indoor) out.push(c.rain ? "Indoors, so the rain doesn't matter" : "Indoors");
  if (p.g === "maker") out.push("Meet the maker");
  if (p.g === "winery") out.push("Tastings, so someone else should drive");
  if (p.g === "village") out.push("Wander, then lunch in the square");
  if (p.acc) out.push("Step-free access to the sea");
  return out.slice(0, 2).join(" · ") || p.c;
}

/** Where to plan from when no hotel is set: the town centres, west to east. */
/** Somewhere a day can start from: a name, its area, and a centre for drive times. */
export interface PlanTown { n: string; d: string; ll: LL }
export const TOWNS: PlanTown[] = [
  { n: "Paphos", d: "paphos", ll: [34.7557, 32.4161] }, { n: "Polis and Latchi", d: "akamas", ll: [35.0367, 32.4264] },
  { n: "Limassol", d: "limassol", ll: [34.6786, 33.0413] }, { n: "Troodos", d: "troodos", ll: [34.9226, 32.8776] },
  { n: "Nicosia", d: "nicosia", ll: [35.1725, 33.365] }, { n: "Larnaca", d: "larnaca", ll: [34.9167, 33.6292] },
  { n: "Ayia Napa", d: "ayianapa", ll: [34.9887, 33.9997] }, { n: "Protaras", d: "protaras", ll: [35.0125, 34.0583] },
];

/** The start saved on this phone: always a town centre from our list, never the phone's own position. */
export function savedStart(s: { town?: string; at?: PlanTown } | null): PlanTown | null {
  const main = TOWNS.find((x) => x.n === s?.town);
  if (main) return main;
  const a = s?.at;
  return a && a.n === s?.town && Array.isArray(a.ll) && a.ll.length === 2 && a.ll.every((v) => typeof v === "number") ? { n: a.n, d: String(a.d ?? ""), ll: a.ll } : null;
}

/** A plan as a link: place ids, the town it starts from (never a position) and the choices. Read back by `readShare`. */
export function shareQuery(ids: string[], town: string, c: Choice): string {
  const q = new URLSearchParams({ p: ids.join(","), f: town, w: c.who, m: c.mood, t: c.time });
  if (c.bus) q.set("bus", "1");
  return q.toString();
}
export function readShare(search: string): { ids: string[]; town: string; c: Partial<Choice> } | null {
  const q = new URLSearchParams(search);
  const ids = (q.get("p") ?? "").split(",").filter((x) => /^[a-z0-9-]{2,60}$/i.test(x)).slice(0, 3);
  if (!ids.length) return null;
  const pick = <T extends string>(list: readonly T[], v: string | null) => list.find((x) => x === v);
  const c: Partial<Choice> = {};
  const who = pick(WHO, q.get("w")), mood = pick(MOOD, q.get("m")), time = pick(TIME, q.get("t"));
  if (who) c.who = who; if (mood) c.mood = mood; if (time) c.time = time;
  if (q.get("bus") === "1") c.bus = true;
  return { ids, town: (q.get("f") ?? "").slice(0, 60), c };
}
