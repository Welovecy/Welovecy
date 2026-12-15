import { describe, expect, it } from "vitest";
import fs from "node:fs";
import raw from "../data/venue_pages.json";
import images from "../data/images.json";
import businesses from "../data/businesses.json";
import { nowLine, type VenuePage } from "../src/lib/venuePages";

const pages = (raw as { pages: Record<string, VenuePage> }).pages;
const BUSINESSES = businesses as unknown as { i: string }[];
const img = images as Record<string, { u: string; l: string }>;

describe("venue pages", () => {
  it("belong to a record we hold and lead with a photo we may use", () => {
    for (const id of Object.keys(pages)) {
      expect(BUSINESSES.some((b) => b.i === id), id).toBe(true);
      expect(img[`biz-${id}`], id).toBeTruthy();
      for (const k of Object.keys(img).filter((k) => k === `biz-${id}` || k.startsWith(`biz-${id}.`))) {
        expect(["Our own photography", "Courtesy of the venue"]).toContain(img[k].l);
        expect(fs.existsSync(`public${img[k].u}`), img[k].u).toBe(true);
      }
    }
  });
  it("never carry a price, opening hours, a claim of being open, or a long dash", () => {
    for (const [id, p] of Object.entries(pages)) {
      const text = JSON.stringify(p);
      expect(text, id).not.toMatch(/€|\b\d+[.,]\d{2}\b|\bopen (now|today|daily|every)|\bopens?\b at|\d{1,2}[:.]\d{2}\s*(am|pm)?\s*(to|-)|\u2014|\u2013/i);
      for (const d of [...p.table, ...(p.also ?? [])]) { expect(d.n.length).toBeGreaterThan(2); if (d.img) expect(img[d.img], d.img).toBeTruthy(); }
      expect(p.from.length).toBeGreaterThan(20);
    }
  });
  it("name who gave an award, and drop a seasonal line after its last day", () => {
    for (const p of Object.values(pages)) {
      if (p.awards) { expect(p.awards.by.length).toBeGreaterThan(12); expect(p.awards.by).not.toMatch(/owner/i); }
      if (p.now) { expect(nowLine(p, p.now.until)).toBeTruthy(); expect(nowLine(p, "2099-01-01")).toBeUndefined(); }
    }
  });
});
