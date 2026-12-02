import raw from "@data/contributors.json";
import { getPlace, getPoi, listingHref, placeHref } from "./data";

/**
 * Founding Contributors: community members who share their photos and tips of Cyprus.
 * Profiles are built from data/contributors.json, which only ever holds what was approved
 * (submissions wait in a private store until then). Never holds emails or anything private.
 */
export interface ContribPhoto {
  /** public path, e.g. /img/contributors/maria/1.jpg */
  f: string;
  w: number;
  h: number;
  /** image-style key of the place it shows: place-<slug>, beach-<id> or poi-<id> */
  at?: string;
  /** the place in their words, when it isn't one of ours */
  where?: string;
  cap?: string;
}
export interface Contributor {
  slug: string;
  /** founding number, 1 to 20, never reused */
  no: number;
  name: string;
  area: string;
  bio: string;
  /** Instagram handle without @ */
  ig?: string;
  avatar: string;
  /** index into photos used as the cover */
  cover?: number;
  joined: string;
  photos: ContribPhoto[];
  tips?: { at?: string; where?: string; t: string; checked: string }[];
}

const DATA = raw as unknown as { spots: number; people: Contributor[] };
export const SPOTS = DATA.spots;
export const CONTRIBUTORS: Contributor[] = DATA.people.slice().sort((a, b) => a.no - b.no);
export const spotsLeft = () => Math.max(0, SPOTS - CONTRIBUTORS.length);
export const getContributor = (slug: string) => CONTRIBUTORS.find((c) => c.slug === slug);
export const contributorHref = (slug: string) => `/contributors/${slug}`;
export const badge = (c: Contributor) => `Founding Contributor · No. ${String(c.no).padStart(2, "0")} of ${SPOTS}`;
export const coverOf = (c: Contributor) => c.photos[c.cover ?? 0];

/** Where a photo or tip is: our page for it when we have one. */
export function placeOf(at?: string, where?: string): { name: string; href?: string } | null {
  if (at?.startsWith("place-")) {
    const p = getPlace(at.slice(6));
    if (p) return { name: p.name, href: placeHref(p.slug) };
  }
  if (at && /^(beach|poi)-/.test(at)) {
    const id = at.replace(/^(beach|poi)-/, "");
    const r = getPoi(id);
    if (r) return { name: r.n, href: listingHref(r.i) };
  }
  return where ? { name: where } : null;
}

/** Contributor photos of one place (by image key), with who took them, for the place's own page. */
export function contributionsFor(...keys: string[]) {
  const want = new Set(keys.filter(Boolean));
  const out: { c: Contributor; p: ContribPhoto }[] = [];
  for (const c of CONTRIBUTORS) for (const p of c.photos) if (p.at && want.has(p.at)) out.push({ c, p });
  return out;
}

/** Who took a photo, when it's one of our contributors' (by its served path). */
export function byOf(u: string): { name: string; href: string; avatar: string } | undefined {
  for (const c of CONTRIBUTORS) if (c.photos.some((p) => p.f === u)) return { name: c.name, href: contributorHref(c.slug), avatar: c.avatar };
  return undefined;
}

/** Contributor photos of a place as hero slides, each with who took it. */
export function slidesFor(name: string, ...keys: string[]) {
  return contributionsFor(...keys).map(({ c, p }) => ({ u: p.f, t: p.cap || `${name}, photo by ${c.name}`, by: { name: c.name, href: contributorHref(c.slug), avatar: c.avatar } }));
}

export { LIMITS } from "./contributorLimits";
