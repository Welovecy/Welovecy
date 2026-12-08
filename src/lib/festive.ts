/**
 * Christmas and New Year hotel offers: one set of records for the shareable guide (an Island Update) and for
 * the row on each hotel's page, so a price or a withdrawal changes in both at once. Browser-safe.
 *
 * Editorial, not advertising: the hotels on the Cyprus Hotel Association's festive listing, each line read from
 * the hotel's own brochure. Every price stays tied to its meal, date and basis. An offer stops showing when its
 * day is over in Cyprus; a hotel with nothing left drops out; after `until` the guide says the season has ended.
 */
import raw from "@data/festive.json";

export interface FestiveOffer { on: string; to?: string; t: string; k: "meal" | "stay" | "family"; time?: string; price?: string; note?: string }
export interface FestiveHotel { id: string; name: string; town: string; area: string; phone?: string; note?: string; links: { t: string; u: string }[]; offers: FestiveOffer[] }
interface Doc { slug: string; until: string; checked: string; source: { t: string; u: string }; hotels: FestiveHotel[] }

export const FESTIVE = raw as unknown as Doc;
export const FESTIVE_HREF = `/updates/${FESTIVE.slug}`;

/** Today's date in Cyprus, whatever the phone's own clock zone. */
export const cyDate = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Nicosia", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** The season is over from 00:00 Cyprus time on the `until` date. */
export const seasonOver = (today = cyDate()) => today >= FESTIVE.until;
/** An offer shows until its day (or the last day of its run) is over. */
export const offerLive = (o: FestiveOffer, today = cyDate()) => !seasonOver(today) && (o.to ?? o.on) >= today;
export const liveOffers = (h: FestiveHotel, today = cyDate()) => h.offers.filter((o) => offerLive(o, today)).sort((a, b) => a.on.localeCompare(b.on));
/** Hotels that still have something to offer, grouped by area in the order of the file. */
export function liveByArea(today = cyDate()): { area: string; hotels: FestiveHotel[] }[] {
  const out: { area: string; hotels: FestiveHotel[] }[] = [];
  for (const h of FESTIVE.hotels) {
    if (!liveOffers(h, today).length) continue;
    const g = out.find((x) => x.area === h.area) ?? (out.push({ area: h.area, hotels: [] }), out[out.length - 1]);
    g.hotels.push(h);
  }
  return out;
}
export const festiveFor = (id: string) => FESTIVE.hotels.find((h) => h.id === id);

const day = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
/** "Thu 24 Dec", or "19 Dec to 2 Jan" for a run of days. */
export const whenOf = (o: FestiveOffer) => (o.to ? `${day(o.on, { day: "numeric", month: "short" })} to ${day(o.to, { day: "numeric", month: "short" })}` : day(o.on, { weekday: "short", day: "numeric", month: "short" }));
