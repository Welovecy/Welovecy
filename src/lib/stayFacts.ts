// What a place to stay says about itself, kept apart from the official register and from anything we work out ourselves.
// Every fact carries the page it was read on and the day we read it. Unknown is left out, never guessed; a booking site's
// tag is never a source. `adults.only` is "hotel" when the whole property takes adults only and "part" when only a wing,
// pool or section does: the two must never be shown as the same thing. `min` is the youngest guest accepted, where the hotel states it.
// `adults.listed` is a layer of its own: the minimum guest age travel and booking sites list for the hotel, kept only where the
// sites we read agree. It is shown as their figure, with the sites named and "confirm with the hotel", never as the hotel's word.
import F from "../../data/stay_facts.json";

export interface Sourced { src: string; on: string; by?: "group" }
export interface StayFacts {
  adults?: Sourced & { only: "hotel" | "part"; min?: number; part?: string; couples?: boolean; listed?: { min: number; by: { name: string; url: string }[]; on: string } };
  kidsClub?: Sourced & { ages?: string; months?: string };
  waterPlay?: Sourced & { what: string; months?: string };
  allInclusive?: Sourced & { offered: true };
}
const ALL = (F as unknown as { facts: Record<string, StayFacts> }).facts;
export function stayFacts(id: string): StayFacts | null { return ALL[id] ?? null; }
export const STAY_FACT_IDS = Object.keys(ALL);

const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** The lines a hotel page shows, each with where it came from. */
export interface StayLine { k: string; label: string; text: string; src: string; checked: string; group: boolean; sites?: { name: string; url: string }[] }
export function stayLines(f: StayFacts): StayLine[] {
  const out: StayLine[] = [];
  if (f.adults) out.push({ k: "adults", label: f.adults.only === "hotel" ? (f.adults.couples ? "Couples only" : "Adults only") : "Adults-only area", text: f.adults.only === "hotel" ? (f.adults.min ? `Guests aged ${f.adults.min} and over` : `The hotel says it is for ${f.adults.couples ? "couples" : "adults"} only; it does not state a minimum age on the page we read`) : `${f.adults.part ?? "Part of the hotel"} is for adults${f.adults.min ? ` aged ${f.adults.min} and over` : ""}; the rest of the hotel takes families`, src: f.adults.src, checked: day(f.adults.on), group: f.adults.by === "group" });
  const li = f.adults?.only === "hotel" && !f.adults.min ? f.adults.listed : undefined;
  if (li?.by.length) out.push({ k: "age", label: "Minimum age", text: `Travel sites list this hotel for guests aged ${li.min} and over. Confirm with the hotel when you book`, src: li.by[0].url, checked: day(li.on), group: false, sites: li.by });
  if (f.kidsClub) out.push({ k: "kids", label: "Children's club", text: [f.kidsClub.ages ? `Ages ${f.kidsClub.ages}` : "Ages not stated", f.kidsClub.months].filter(Boolean).join(", "), src: f.kidsClub.src, checked: day(f.kidsClub.on), group: f.kidsClub.by === "group" });
  if (f.waterPlay) out.push({ k: "water", label: "Water play", text: [f.waterPlay.what, f.waterPlay.months].filter(Boolean).join(", "), src: f.waterPlay.src, checked: day(f.waterPlay.on), group: f.waterPlay.by === "group" });
  if (f.allInclusive) out.push({ k: "ai", label: "All-inclusive", text: "Offered, according to the hotel", src: f.allInclusive.src, checked: day(f.allInclusive.on), group: f.allInclusive.by === "group" });
  return out;
}
