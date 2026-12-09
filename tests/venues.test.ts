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

describe("what we were told on 9 December", () => {
  const state = (id: string, iso: string) => { const h = parseHours(getBusiness(id)!.hrs!); return h ? openState(h, new Date(iso))?.open ?? false : false; };
  it("Jello and Ocean Basket read as open at lunchtime", () => {
    expect(state("cy-00226", "2026-12-10T11:00:00Z")).toBe(true);
    expect(state("cy-00252", "2026-12-10T11:00:00Z")).toBe(true);
    expect(state("cy-00252", "2026-12-10T20:15:00Z")).toBe(false); // Thursday closes 22:00 Cyprus time
    expect(state("cy-00252", "2026-12-11T20:15:00Z")).toBe(true); // Friday 22:30
  });
  it("Inamo and Rocas are closed for the winter, and never read as open", () => {
    for (const id of ["cy-00476", "cy-00530"]) { expect(getBusiness(id)!.hrs).toMatch(/^Closed for the winter/); expect(state(id, "2026-12-10T17:00:00Z")).toBe(false); }
    expect(getBusiness("cy-00530")!.hrs).toContain("Opens again in March");
  });
  it("Sesoula Kalamaki is closed for its holidays and never read as open meanwhile", () => {
    if (new Date().toISOString().slice(0, 10) > "2026-12-25") return;
    expect(getBusiness("cy-00270")!.hrs).toMatch(/^Closed for holidays from 7 December to 25 December 2026/);
    expect(state("cy-00270", "2026-12-10T12:00:00Z")).toBe(false);
  });
});
