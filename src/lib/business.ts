/**
 * "Your business on We Love Cyprus": what the form asks and what the API accepts, in one place so the two
 * can't drift, and a pure check a test can pin down. Nothing sent here is ever published by code:
 * Dami approves each one, and a claim on an existing page is confirmed with the contact on the official register.
 */
export const BIZ = { photos: 6, name: 80, short: 60, link: 200, text: 600, email: 120, phone: 24, bytes: 4 * 1024 * 1024 } as const;

export const BIZ_KINDS = [
  "Hotel, apartment or villa", "Restaurant, taverna or café", "Bar or club", "Boat trips or water sports", "Tours or guiding",
  "Activity or day out", "Wellness or beauty", "Shop or maker", "Car hire, taxi or transfers", "Photography or events", "Home or property services", "Something else",
] as const;
export const BIZ_STATUS = ["Registered company", "Self-employed", "Charity or club", "Not sure"] as const;
export const BIZ_ROLES = ["Owner", "Manager", "I work there"] as const;

export interface BizDoc {
  sid: string; at: string;
  /** claim = a page we already have; new = not on the site yet */
  mode: "claim" | "new";
  listing?: string; listingName?: string;
  name: string; kind: string; area: string; phone: string; web: string; reviews: string;
  status: string; reg: string; hours: string; about: string; featured: boolean; photos: number;
  contact: { name: string; role: string; email: string; phone: string };
  consent: { text: string; at: string };
}

const SID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LISTING = /^[a-z0-9][a-z0-9-]{1,60}$/i;
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
/** A link someone typed: keep it only if it is a plain http(s) address (we add https:// to "example.com"). */
export function cleanLink(v: unknown): string {
  let s = clean(v, BIZ.link);
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u.toString() : ""; } catch { return ""; }
}

/** Turn whatever arrived into a clean record, or say what is missing in plain words. */
export function readBusiness(b: Record<string, unknown>, at: string): { doc: BizDoc } | { error: string } {
  const sid = String(b.sid ?? "");
  const mode = b.mode === "claim" ? "claim" : "new";
  const c = (b.contact ?? {}) as Record<string, unknown>;
  const pick = <T extends readonly string[]>(v: unknown, list: T, fallback: string) => (list as readonly string[]).includes(String(v)) ? String(v) : fallback;
  const doc: BizDoc = {
    sid, at, mode,
    name: clean(b.name, BIZ.name), kind: pick(b.kind, BIZ_KINDS, mode === "claim" ? "" : "Something else"), area: clean(b.area, BIZ.short),
    phone: clean(b.phone, BIZ.phone).replace(/[^\d+ ]/g, ""), web: cleanLink(b.web), reviews: cleanLink(b.reviews),
    status: pick(b.status, BIZ_STATUS, "Not sure"), reg: clean(b.reg, BIZ.short), hours: clean(b.hours, 200), about: clean(b.about, BIZ.text),
    featured: b.featured === true, photos: Math.max(0, Math.min(BIZ.photos, Number(b.photos) || 0)),
    contact: { name: clean(c.name, BIZ.short), role: pick(c.role, BIZ_ROLES, "Owner"), email: clean(c.email, BIZ.email).toLowerCase(), phone: clean(c.phone, BIZ.phone).replace(/[^\d+ ]/g, "") },
    consent: { text: "business-speaks-for-v1", at },
  };
  if (mode === "claim") {
    const id = String(b.listing ?? "");
    if (!LISTING.test(id)) return { error: "Please pick your business from the list again." };
    doc.listing = id; doc.listingName = clean(b.listingName, BIZ.name);
  }
  if (!SID.test(sid)) return { error: "Please reload the page and try again." };
  if (!doc.name) return { error: "Please tell us the name of the business." };
  if (mode === "new" && !doc.area) return { error: "Please tell us the town or area." };
  if (mode === "claim" && !doc.about && !doc.hours && !doc.phone && !doc.web && !doc.reviews && !doc.photos) return { error: "Please tell us what to change or add." };
  if (!doc.contact.name || !EMAIL.test(doc.contact.email)) return { error: "Please add your name and an email we can reply to." };
  if (b.consent !== true) return { error: "Please tick the box to say you speak for this business." };
  return { doc };
}
