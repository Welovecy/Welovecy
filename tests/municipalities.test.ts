import { describe, expect, it } from "vitest";
import raw from "../data/municipalities.json";
import { INDEX_PLACES } from "../src/lib/placeIndex";

type M = { name: string; mayor: string; phone: string; website: string; muni?: string; sources: { t: string; u: string }[]; checked: string; works: { src: number }[] };
const all = Object.entries(raw as unknown as Record<string, M>);

describe("municipality pages", () => {
  it("each names a municipality in the official list, with places under it", () => {
    for (const [id, m] of all) {
      expect(m.muni, id).toBeTruthy();
      expect(INDEX_PLACES.filter((p) => p.m === m.muni).length, id).toBeGreaterThan(0);
    }
  });
  it("each has a mayor, a Cyprus landline, an https website and dated sources", () => {
    for (const [id, m] of all) {
      expect(m.mayor.length, id).toBeGreaterThan(4);
      expect(m.phone, id).toMatch(/^2\d{7}$/);
      expect(m.website, id).toMatch(/^https:\/\//);
      expect(m.sources.length, id).toBeGreaterThan(0);
      expect(m.checked, id).toMatch(/\d{4}$/);
      for (const w of m.works) expect(m.sources[w.src], id).toBeTruthy();
    }
  });
});
