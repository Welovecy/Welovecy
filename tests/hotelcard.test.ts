import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { ogFor } from "@/lib/og";
import { BUSINESSES, isStay } from "@/lib/data";

describe("the share card for a hotel's around page", () => {
  const stays = BUSINESSES.filter((b) => isStay(b) && b.ll);
  it("names the hotel and gives only estimates", () => {
    for (const b of stays.slice(0, 200)) {
      const c = ogFor(`/listing/${b.i}/around`);
      expect(c.title).toBe(`What's around ${b.n}`);
      for (const chip of c.chips) expect(chip).toMatch(/^((Beach|Supermarket|Bus stop) about \d+ min (walk|drive)|By the sea)$/);
      expect(c.chips.filter((x) => x.startsWith("Supermarket")).every((x) => x.endsWith("walk"))).toBe(true);
    }
  });
  it("falls back to the listing card for a place with no pin", () => {
    const b = BUSINESSES.find((x) => isStay(x) && !x.ll)!;
    expect(ogFor(`/listing/${b.i}/around`).title).toBe(b.n);
  });
});
