import raw from "../../data/local.json";
import { BIZ_KINDS } from "./business";

/**
 * Local businesses: the free profile any genuine business in the Republic can have, sent through /list-your-business
 * and approved by Dami. Everything shown is the owner's own words and details; we add nothing and say so on the page.
 * Not part of the visitor guide's licensed listings (data/businesses.json): no pins, no "what's around", never called open.
 * Not listed: gambling, adult services, investment schemes, anything not legal or not operating in the Republic.
 */
export interface LocalBiz {
  slug: string; n: string;
  /** one of the form's kinds */
  kind: (typeof BIZ_KINDS)[number];
  /** what it does in two or three words, when the kind is "Something else" */
  what?: string;
  area: string; d?: string;
  /** where it is, when the business or Dami has given us its own map pin: a Directions button, nothing else (no "what's around") */
  ll?: [number, number];
  /** street address as the business gives it, and one line on what to look for when you arrive (only from their own page or from us after a visit) */
  addr?: string; find?: string;
  phone: string; web: string; reviews: string;
  /** as the owner wrote them: shown as text, never read as open or closed */
  hours: string;
  /** where the hours were read, when it was not the owner or their own website ("Google Maps, 19 December"): the row then says so */
  hoursFrom?: string;
  about: string;
  photos: { f: string; wh: number[] }[];
  added: string;
  /** the submission it came from, for our records; empty when we wrote the profile ourselves from `src` */
  sid: string;
  /** a profile we wrote from the business's own website (Dami asked for it): the page then says so, with the day we read it, and never "in their words" */
  src?: { t: string; u: string; on: string };
  /** an advertising partner's deeper page: always labelled, never ranked above a free profile */
  partner?: LocalPartner;
}
/** What a featured (advertising) partner's page adds. Everything here is the business's own, passed by Dami on the review desk. */
export interface LocalPartner {
  since: string;
  /** a longer story, in paragraphs */
  story?: string[];
  /** more photos, after the first three */
  gallery?: { f: string; wh: number[] }[];
  /** what they offer, as cards: a name, a line, an optional link to their own page. Never a price we cannot see on their page. */
  offers?: { t: string; d: string; href?: string }[];
  /** posts written by the business, newest first; signed as theirs on the page */
  posts?: { date: string; t: string; body: string[] }[];
}
export const LOCAL = (raw as { list: LocalBiz[] }).list;
export const LOCAL_MAX_PHOTOS = 3;
export const isPartner = (b: LocalBiz) => Boolean(b.partner);
export const photosOf = (b: LocalBiz) => [...b.photos, ...(b.partner?.gallery ?? [])];
export const localHref = (slug: string) => `/local/${slug}`;
export const getLocal = (slug: string) => LOCAL.find((b) => b.slug === slug);
export const whatOf = (b: LocalBiz) => b.what || (b.kind === "Something else" ? "Local business" : b.kind); // their own two or three words win: a kind like "Car hire, taxi or transfers" would promise more than a car hire office does
/** Businesses grouped under the heading visitors would look for, biggest group first, names in order. */
export function localGroups(): [string, LocalBiz[]][] {
  const m = new Map<string, LocalBiz[]>();
  for (const b of LOCAL) { const k = b.kind === "Something else" ? "More local services" : b.kind; m.set(k, [...(m.get(k) ?? []), b]); }
  return [...m.entries()].map(([k, l]) => [k, l.sort((a, b) => a.n.localeCompare(b.n))] as [string, LocalBiz[]]).sort((a, b) => (a[0] === "More local services" ? 1 : b[0] === "More local services" ? -1 : b[1].length - a[1].length || a[0].localeCompare(b[0])));
}
export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
export const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
export const addedText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Nicosia" });
