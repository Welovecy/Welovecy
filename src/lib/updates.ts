import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { isExpired, type UpdateCard, type UpdateCategory, type UpdateRegion, type UpdateSource, type UpdateStatus } from "./updatesMeta";

/**
 * Island Updates are Markdown files in content/updates. Front matter (dates as quoted ISO strings, Cyprus time):
 *   title, summary, status, category, regions [..], places [place slugs], who (one line: who this is for),
 *   published, updated, expires?, image? (/img/... path), alt?, warning? (true only for an official warning in force),
 *   sources [{ t, u, date }], related [{ t, h }], caption (Facebook text, no link: the share adds it)
 * Body: our own words, 100 to 180, then a "## What it means for you" section.
 */
export interface Update extends UpdateCard {
  who: string; places: string[]; sources: UpdateSource[]; related: { t: string; h: string }[]; caption: string; html: string;
}

const DIR = path.join(process.cwd(), "content", "updates");
const str = (v: unknown) => (v instanceof Date ? v.toISOString() : v == null ? undefined : String(v));

function load(): Update[] {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_")).map((f) => {
    const { data: d, content } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
    return {
      slug: f.replace(/\.md$/, ""),
      title: d.title, summary: d.summary, status: d.status as UpdateStatus, category: d.category as UpdateCategory,
      regions: (d.regions ?? ["all"]) as UpdateRegion[], places: d.places ?? [], who: d.who ?? "",
      published: str(d.published)!, updated: str(d.updated ?? d.published)!, expires: str(d.expires),
      image: d.image, alt: d.alt, warning: !!d.warning,
      sources: d.sources ?? [], related: d.related ?? [], caption: d.caption ?? "",
      html: marked.parse(content, { async: false }) as string,
    } satisfies Update;
  }).sort((a, b) => b.updated.localeCompare(a.updated));
}

export const UPDATES = load();
export const getUpdate = (slug: string) => UPDATES.find((u) => u.slug === slug);
/** Live now (not ended), newest change first. */
export const liveUpdates = (now = Date.now()) => UPDATES.filter((u) => !isExpired(u, now));
export const updatesFor = (place: string, now = Date.now()) => liveUpdates(now).filter((u) => u.places.includes(place));
/** Cards use the 900 px copy of a photo when there is one (a full-size photo in a small tile wastes phone data). */
const small = (img?: string) => {
  if (!img || !img.startsWith("/") || !/\.jpe?g$/i.test(img)) return img;
  const s = img.replace(/(\.jpe?g)$/i, "-900$1");
  return fs.existsSync(path.join(process.cwd(), "public", s)) ? s : img;
};
export const card = (u: Update): UpdateCard => ({ slug: u.slug, title: u.title, summary: u.summary, status: u.status, category: u.category, regions: u.regions, published: u.published, updated: u.updated, expires: u.expires, image: small(u.image), alt: u.alt, warning: u.warning });
