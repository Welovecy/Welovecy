import { describe, expect, it } from "vitest";
import raw from "../data/voices.json";
import { campaignOf } from "../src/lib/campaign";
import { kitFor, tagged, usable, validSlug, type Voice } from "../src/lib/voices";

const all = (raw as { voices: Voice[] }).voices;
const v: Voice = { slug: "paphos-life", name: "Paphos Life", kind: "Facebook page", area: "paphos", district: "paphos", link: "https://example.com", about: "x", since: "2026-12-14" };

describe("local voices", () => {
  it("never shows a sample on the live site, and never holds an email or a phone", () => {
    expect(usable(all, true).some((x) => x.sample)).toBe(false);
    expect(JSON.stringify(all)).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}|\+357|\b9\d{7}\b/i);
    for (const x of all) expect(validSlug(x.slug)).toBe(true);
  });
  it("makes links our visit counter can read: who shared, and which post", () => {
    const link = tagged("/pharmacies-on-duty/paphos", v.slug, "pharmacy");
    expect(campaignOf(new URL(link).search)).toEqual({ name: "pharmacy", from: "paphos-life" });
    expect(tagged("/ask?q=x", v.slug, "aphrodite")).toContain("?q=x&utm_source=paphos-life");
  });
  it("gives every post a link of its own and no claim that can go stale", () => {
    const kit = kitFor(v, "Paphos", "Paphos, Coral Bay and Polis");
    expect(kit.length).toBeGreaterThanOrEqual(5);
    for (const p of kit) {
      expect(p.text.endsWith(p.link)).toBe(true);
      expect(campaignOf(new URL(p.link).search)?.from).toBe("paphos-life");
      expect(p.text).not.toMatch(/—|open now|cheapest|\d+°|€/i);
    }
    expect(kit[0].link).toContain("/pharmacies-on-duty/paphos");
  });
});
