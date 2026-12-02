import { describe, expect, it } from "vitest";
import wed from "../data/wedding_venues.json";
import biz from "../data/businesses.json";

describe("wedding venues", () => {
  const towns = new Set(wed.towns.map((t) => t.id));
  const ids = new Set((biz as { i: string }[]).map((b) => b.i));
  it("every venue has an official source and a known town", () => {
    for (const v of wed.venues) {
      expect(v.src, v.n).toMatch(/^https:\/\//);
      expect(towns.has(v.town), v.n).toBe(true);
    }
  });
  it("linked hotels exist in our register", () => {
    for (const v of wed.venues as { n: string; biz?: string }[]) if (v.biz) expect(ids.has(v.biz), v.n).toBe(true);
  });
  it("every town has a wedding office contact", () => {
    for (const t of wed.towns) { expect(t.tel).toMatch(/^\+357/); expect(t.email).toContain("@"); }
  });
  it("names contain no em dashes", () => {
    for (const v of wed.venues) expect(v.n).not.toContain("—");
  });
});
