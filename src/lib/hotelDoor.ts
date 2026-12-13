import { norm } from "./text";

/** The few fields of a /search-index.json entry this needs. */
export interface DoorEntry { t: string; n: string; h: string; q?: string; s?: string }

const FILLER = new Set(["the", "hotel", "hotels", "and", "spa", "resort", "apartments", "apts", "in", "at", "paphos", "pafos", "cyprus", "beach"]);

/**
 * A hotel's name typed into the homepage box opens that hotel's "what's around" page, with no AI call.
 * Returns the page when the words name exactly one hotel we hold (or one whose name is exactly what was typed),
 * "search" when several places match so the visitor can pick, and null when nothing does (Aphrodite takes it).
 * The index already links a pinned hotel to its around page and an unpinned one to its own page.
 */
export function hotelDoor(typed: string, list: DoorEntry[]): string | "search" | null {
  const nq = norm(typed);
  const words = nq.split(" ").filter((w) => w.length >= 2);
  if (!words.length || words.length > 6) return null;
  const key = words.filter((w) => !FILLER.has(w));
  // "beach hotel" alone names nothing; a real name has a word of its own
  if (!key.some((w) => w.length >= 4)) return null;
  const hits = list.filter((e) => { const q = e.q || norm(`${e.n} ${e.s ?? ""}`); return key.every((w) => q.includes(w)); });
  if (!hits.length) return null;
  const hotels = hits.filter((e) => e.t === "h");
  const strip = (s: string) => norm(s).split(" ").filter((w) => !FILLER.has(w)).join(" ");
  const exact = hotels.filter((e) => strip(e.n) === key.join(" "));
  // one word that several hotels carry (Dionysos, Nissi) is a list to pick from, even when one of them is named exactly that
  if (exact.length === 1 && (key.length >= 2 || hotels.length === 1)) return exact[0].h;
  if (hotels.length === 1 && hits.length === 1) return hotels[0].h;
  return "search";
}
