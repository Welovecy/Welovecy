import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import research from "../data/research.json";
import raw from "../data/businesses.json";
import { getBusiness } from "../src/lib/data";
import { openState, parseHours } from "../src/lib/openNow";

type V = { w?: string; hrs?: string; season?: string; cz?: string[]; src: { u: string }; sd: string };
const venues = (research as unknown as { venues: Record<string, V> }).venues;
const reg = new Map((raw as unknown as { i: string; w?: string; cz?: string[]; g: string }[]).map((b) => [b.i, b]));

describe("venue research", () => {
  it("every row is one of our eating or drinking records, with its own page and a source", () => {
    for (const [id, v] of Object.entries(venues)) {
      const b = reg.get(id);
      expect(b && ["eat", "cafe", "night"].includes(b.g), id).toBe(true);
      expect(v.w, id).toMatch(/^https:\/\//);
      expect(v.src.u, id).toMatch(/^https:\/\//);
      expect(v.sd, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("fills blanks only: what the register gave us is never replaced", () => {
    for (const id of Object.keys(venues)) {
      const before = reg.get(id)!, now = getBusiness(id)!;
      if (before.w) expect(now.w, id).toBe(before.w);
      if (before.cz?.length) expect(now.cz, id).toEqual(before.cz);
    }
  });
  it("a season is never read as open today", () => {
    for (const [id, v] of Object.entries(venues)) {
      if (!v.season || v.hrs) continue;
      const h = parseHours(getBusiness(id)!.hrs!);
      if (h) expect(openState(h, new Date("2026-12-09T18:00:00Z"))?.open ?? false, id).toBe(false);
    }
  });
});

describe("hours switched on by a yes", () => {
  it("Liquid Cafe reads as open at lunchtime and after midnight, shut at dawn", () => {
    const h = parseHours(getBusiness("cy-00172")!.hrs!);
    expect(h).not.toBeNull();
    expect(openState(h, new Date("2026-12-09T10:00:00Z"))?.open).toBe(true);
    expect(openState(h, new Date("2026-12-09T23:30:00Z"))?.open).toBe(true);
    expect(openState(h, new Date("2026-12-10T03:00:00Z"))?.open).toBe(false);
  });
});
