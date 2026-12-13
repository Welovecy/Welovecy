import raw from "../../data/offers.json";

/**
 * We Love Cyprus offers: a deal a restaurant sets itself (what, which days, which hours, until when) and a guest shows
 * at the table as a pass with a QR code. No booking, no account, no database: the pass is the offer's page for today,
 * and the restaurant's scan opens a check page that says whether it is valid right now.
 * This file is safe for the browser (the pass and the check page work out "now" on the phone).
 */
export interface Offer {
  id: string; biz: string; title: string; what: string;
  /** 0 Sunday … 6 Saturday */ days: number[]; from: string; to: string; start: string; end: string;
  /** made up for a preview: never shown on the live site */ sample?: boolean;
}

const LIVE_SITE = process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
/** Offers the site may show: on the live site never a sample. Past offers are dropped by `offerState`, on the clock. */
export const usable = (list: Offer[], liveSite: boolean) => list.filter((o) => !(liveSite && o.sample));
export const OFFERS: Offer[] = usable((raw as { offers: Offer[] }).offers, LIVE_SITE);
export const getOffer = (id: string) => OFFERS.find((o) => o.id === id);
export const offersFor = (biz: string) => OFFERS.filter((o) => o.biz === biz);

/** The date, weekday and minutes past midnight in Cyprus for a moment. */
export function cyClock(now = new Date()): { day: string; dow: number; min: number } {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Nicosia", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { day: `${g("year")}-${g("month")}-${g("day")}`, dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), min: +g("hour") * 60 + +g("minute") };
}
const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3, 5);

export type OfferState = "now" | "later" | "notToday" | "soon" | "ended";
/** Where an offer stands right now: on, on later today, on another day, not started, or over. */
export function offerState(o: Offer, now = new Date()): OfferState {
  const c = cyClock(now);
  if (c.day > o.end) return "ended";
  if (c.day < o.start) return "soon";
  if (!o.days.includes(c.dow)) return "notToday";
  if (c.min >= mins(o.to)) return "notToday";
  return c.min >= mins(o.from) ? "now" : "later";
}

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** "Every day", "Mon to Thu", "Fri, Sat and Sun". */
export function daysText(days: number[]): string {
  if (days.length === 7) return "Every day";
  const week = [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d));
  const idx = week.map((d) => [1, 2, 3, 4, 5, 6, 0].indexOf(d));
  const run = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (run && week.length > 2) return `${DAY[week[0]]} to ${DAY[week[week.length - 1]]}`;
  const names = week.map((d) => DAY[d]);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
}
export const whenText = (o: Offer) => `${daysText(o.days)}, ${o.from} to ${o.to}`;
export function untilText(o: Offer): string {
  const d = new Date(`${o.end}T12:00:00Z`);
  return `Until ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`;
}

/**
 * The short code on a pass: the same for everyone on one day for one offer, so staff can also read it off the screen.
 * It is a check against typing mistakes and yesterday's screenshot, not a secret: anyone can open today's pass, which
 * is the point (the offer is public). One-use codes need accounts and a database, and wait for stage 3.
 */
export function passCode(offerId: string, day: string): string {
  let h = 2166136261;
  for (const ch of `${offerId}|${day}|wlc`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let n = h >>> 0, out = "";
  for (let i = 0; i < 5; i++) { out += A[n % A.length]; n = Math.floor(n / A.length); }
  return out;
}
export const passHref = (id: string) => `/pass/${id}`;
export const checkHref = (id: string, day: string) => `/pass/${id}/check?d=${day}&c=${passCode(id, day)}`;
