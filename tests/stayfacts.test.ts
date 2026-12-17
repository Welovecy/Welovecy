import { describe, expect, it } from "vitest";
import F from "../data/stay_facts.json";
import B from "../data/businesses.json";
import X from "../data/extra_businesses.json";
import { stayLines, type StayFacts } from "../src/lib/stayFacts";

describe("what a hotel says about itself", () => {
  const stays = new Map([...(B as { i: string; g: string }[]), ...(X as unknown as { i: string; g: string }[])].map((b) => [b.i, b.g]));
  const facts = (F as unknown as { facts: Record<string, StayFacts> }).facts;
  it("belongs to a real place to stay, and every fact has its own page and the day we read it", () => {
    for (const [id, f] of Object.entries(facts)) {
      expect(["hotel", "apart"], id).toContain(stays.get(id));
      for (const v of Object.values(f) as { src: string; on: string }[]) { expect(v.src, id).toMatch(/^https:\/\//); expect(v.on, id).toMatch(/^\d{4}-\d\d-\d\d$/); expect(new URL(v.src).hostname, id).not.toMatch(/(^|\.)(booking\.com|expedia\.[a-z.]+|tripadvisor\.[a-z.]+|hotels\.com|tui\.[a-z.]+|jet2holidays\.com)$/i); }
      if (f.adults?.min !== undefined) { expect(f.adults.min, id).toBeGreaterThanOrEqual(12); expect(f.adults.min, id).toBeLessThanOrEqual(21); }
    }
  });
  it("never words a part of a hotel as the whole hotel, and never invents an age", () => {
    const part = stayLines({ adults: { only: "part", part: "The Deluxe wing", src: "https://x.test", on: "2026-12-17" } })[0];
    expect(part.label).toBe("Adults-only area"); expect(part.text).toContain("the rest of the hotel takes families");
    const noAge = stayLines({ adults: { only: "hotel", src: "https://x.test", on: "2026-12-17" } })[0];
    expect(noAge.text).toContain("does not state a minimum age"); expect(noAge.text).not.toMatch(/\d/);
  });
});
