import type { Poi } from "./types";

/**
 * Beach notes built only from the official beach register fields we hold (shore, Blue Flag,
 * facilities, bathing water profile). Nothing here is invented: when a field is missing we say so.
 */

const SHORE: Record<string, string> = { "Sand": "sandy", "Sand and pebbles": "sand and pebble", "Pebbles": "pebble", "Fine pebbles": "fine pebble" };

const list = (a: string[]) => (a.length <= 1 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export const hasLifeguards = (r: Poi) => !!r.fac?.includes("Lifeguards");
export const isSandy = (r: Poi) => /sand/i.test(r.sf ?? "");
const isPebble = (r: Poi) => /pebble/i.test(r.sf ?? "") && !isSandy(r);

/** Two sentences: what kind of beach and where, then what the register lists there. */
export function beachDescription(r: Poi, area?: string): string {
  const shore = r.sf ? SHORE[r.sf] ?? lower(r.sf) : "";
  const where = r.tw && r.tw !== "Not specified" ? r.tw : area ?? "Cyprus";
  const first = `${r.n} is a ${shore ? `${shore} ` : ""}public beach in ${where}${r.bf ? ", with Blue Flag status for 2026" : ""}.`;
  const fac = (r.fac ?? []).filter((f) => f !== "Parking");
  const parking = r.fac?.includes("Parking");
  let second: string;
  if (!r.fac) second = "The official register doesn't list its facilities, so check before you go and bring water and shade.";
  else if (!fac.length) second = parking ? "The register lists parking but nothing else, so bring water and shade." : "The register lists no facilities here, so bring water and shade.";
  else {
    const named = fac.map((f) => (f === "Lifeguards" ? "lifeguards in season" : lower(f)));
    second = `The register lists ${list(named.slice(0, 5))}${named.length > 5 ? ", and more" : ""}${parking ? ", with parking" : ""}.`;
  }
  return `${first} ${second}`;
}

export type KidsVerdict = "good" | "care" | "older";
export interface KidsAnswer { verdict: KidsVerdict; label: string; line: string; basis: string[] }

/** "Good for kids?" from lifeguards and shore first, then the comforts a family needs. */
export function kidsAnswer(r: Poi): KidsAnswer {
  const lg = hasLifeguards(r), sand = isSandy(r), f = r.fac ?? [];
  const basis: string[] = [];
  basis.push(lg ? "lifeguards in season" : r.fac ? "no lifeguards listed" : "lifeguards not listed");
  if (r.sf) basis.push(sand ? (r.sf === "Sand" ? "sandy" : "sand and pebbles") : lower(r.sf));
  if (r.bf) basis.push("Blue Flag");
  for (const [k, w] of [["Toilets", "toilets"], ["Showers", "showers"], ["Playground", "playground"], ["Food and drinks", "food and drinks"]] as const) if (f.includes(k)) basis.push(w);
  if (lg && sand) return { verdict: "good", label: "Good for kids", line: "Lifeguards in season and a sandy shore, the two things that matter most with little ones.", basis };
  if (lg || sand) return { verdict: "care", label: "Fine with care", line: lg ? "Lifeguards in season, but the shore isn't sandy, so bring water shoes." : "A sandy shore, but no lifeguards are listed, so keep a close eye on the water.", basis };
  return { verdict: "older", label: "Better for older kids", line: isPebble(r) ? "Pebbles and no lifeguards listed, so it suits confident swimmers more than toddlers." : "The register doesn't list lifeguards or a sandy shore, so it suits confident swimmers more than toddlers.", basis };
}

export const BLUE_FLAG_CRITERIA = "https://www.blueflag.global/criteria";

/** What we can say about the water: the official profile, and the Blue Flag standard when it applies. */
export function waterLine(r: Poi): { text: string; href?: string; flagNote?: boolean } | null {
  if (!r.bw && !r.bf) return null;
  return {
    text: r.bw ? "The Department of Environment publishes an official bathing water profile for this beach." : "No official bathing water profile is linked for this beach yet.",
    href: r.bw ?? undefined,
    flagNote: !!r.bf,
  };
}
