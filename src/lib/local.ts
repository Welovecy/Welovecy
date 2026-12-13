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
  phone: string; web: string; reviews: string;
  /** as the owner wrote them: shown as text, never read as open or closed */
  hours: string;
  about: string;
  photos: { f: string; wh: number[] }[];
  added: string;
  /** the submission it came from, for our records */
  sid: string;
}
export const LOCAL = (raw as { list: LocalBiz[] }).list;
export const LOCAL_MAX_PHOTOS = 3;
export const localHref = (slug: string) => `/local/${slug}`;
export const getLocal = (slug: string) => LOCAL.find((b) => b.slug === slug);
export const whatOf = (b: LocalBiz) => (b.kind === "Something else" ? b.what || "Local business" : b.kind);
/** Businesses grouped under the heading visitors would look for, biggest group first, names in order. */
export function localGroups(): [string, LocalBiz[]][] {
  const m = new Map<string, LocalBiz[]>();
  for (const b of LOCAL) { const k = b.kind === "Something else" ? "More local services" : b.kind; m.set(k, [...(m.get(k) ?? []), b]); }
  return [...m.entries()].map(([k, l]) => [k, l.sort((a, b) => a.n.localeCompare(b.n))] as [string, LocalBiz[]]).sort((a, b) => (a[0] === "More local services" ? 1 : b[0] === "More local services" ? -1 : b[1].length - a[1].length || a[0].localeCompare(b[0])));
}
export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
export const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
export const addedText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Nicosia" });
