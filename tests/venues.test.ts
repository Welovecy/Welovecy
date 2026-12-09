import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import research from "../data/research.json";
import raw from "../data/businesses.json";
import { getBusiness } from "../src/lib/data";
import { openState, parseHours } from "../src/lib/openNow";
import { eatNear, shutNow, type EatSpot } from "../src/lib/tonight";

type V = { winter?: { open: boolean; t: string }; w?: string; hrs?: string; season?: string; cz?: string[]; src: { u: string }; sd: string };
const venues = (research as unknown as { venues: Record<string, V> }).venues;
const reg = new Map((raw as unknown as { i: string; w?: string; cz?: string[]; g: string }[]).map((b) => [b.i, b]));

describe("venue research", () => {
  it("every row is one of our records, with a dated source; a link is always the venue's own https page", () => {
    for (const [id, v] of Object.entries(venues)) {
      const b = reg.get(id);
      expect(b, id).toBeTruthy();
      if (v.w) { expect(v.w, id).toMatch(/^https:\/\//); expect(v.src.u, id).toMatch(/^https:\/\//); expect(["eat", "cafe", "night"], id).toContain(b!.g); }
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

describe("this winter", () => {
  const state = (id: string, iso: string) => { const h = parseHours(getBusiness(id)!.hrs!); return h ? openState(h, new Date(iso))?.open ?? false : false; };
  it("open this winter comes from the municipality's guide for its own area, or from the venue's own dated posts", () => {
    const open = Object.entries(venues).filter(([, v]) => v.winter?.open);
    expect(open.length).toBeGreaterThanOrEqual(15);
    for (const [id, v] of open) {
      if (/Municipality/.test(v.winter!.t)) expect(getBusiness(id)!.d, id).toBe("protaras");
      else expect(v.winter!.t, id).toMatch(/its (Instagram|Facebook)/); // or the venue's own dated posts
    }
    for (const id of ["cy-00319", "cy-00348", "cy-00563"]) expect(getBusiness(id)!.winter?.open, id).toBe(true);
  });
  it("a place closed for the winter never carries hours, is never read as open, and leaves Tonight", () => {
    for (const id of ["cy-00476", "cy-00530", "cy-00471", "cy-00248", "cy-00549", "cy-00496"]) {
      const b = getBusiness(id)!;
      expect(b.winter?.open, id).toBe(false);
      expect(state(id, "2026-12-10T17:00:00Z"), id).toBe(false);
      expect(shutNow(b.hrs, b.winter, "2026-12-10"), id).toBe(true);
    }
    expect(shutNow("Open May to October (its own website)", undefined, "2026-12-10")).toBe(true);
    expect(shutNow("Open May to October (its own website)", undefined, "2027-06-10")).toBe(false);
    expect(shutNow("Daily 09:00 to 01:00", undefined, "2026-12-10")).toBe(false);
  });
  it("Mojito is shut on Wednesday and open on Thursday evening; Just Italian is open for lunch", () => {
    expect(state("cy-00502", "2026-12-09T17:00:00Z")).toBe(false);
    expect(state("cy-00502", "2026-12-10T17:00:00Z")).toBe(true);
    expect(state("cy-00480", "2026-12-10T11:30:00Z")).toBe(true);
  });
  it("Tonight puts places listed open this winter first, and drops the closed ones", () => {
    const spot = (n: string, w?: 1 | -1): EatSpot => [35.0, 34.0, n, "restaurant", n, ...(w ? [w] as [1 | -1] : [])] as EatSpot;
    const e = eatNear([spot("a"), spot("shut", -1), spot("listed", 1)], [35.0, 34.0]);
    expect(e.eat.map((x) => x.n)).toEqual(["listed", "a"]);
  });
});

describe("the winter guide's places", () => {
  it("every name on the municipality's list is on the site but one we could not place", () => {
    const listed = Object.entries(venues).filter(([, v]) => v.winter?.open).map(([id]) => getBusiness(id)!);
    expect(listed.filter((b) => b.g === "hotel" || b.g === "apart").length).toBe(3);
    expect(listed.filter((b) => b.d === "protaras").length).toBe(35); // 34 names less Mandali, with Kypriakon and Caffè Nero on one record, plus 3 hotels
  });
  it("Tripadvisor's hours say whose they are, ask for a call, and never read as open", () => {
    const ta = Object.keys(venues).map((id) => getBusiness(id)!).filter((b) => /Tripadvisor/.test(b.hrs ?? ""));
    expect(ta.length).toBeGreaterThanOrEqual(4);
    for (const b of ta) { expect(b.hrs, b.i).toMatch(/^Tripadvisor lists .+\. Call to check \(Tripadvisor, \d+ December\)$/); expect(parseHours(b.hrs!), b.i).toBeNull(); expect(b.winter?.open, b.i).toBe(true); }
  });
});

describe("checked by Dami on 9 December", () => {
  const state = (id: string, iso: string) => { const h = parseHours(getBusiness(id)!.hrs!); return h ? openState(h, new Date(iso))?.open ?? false : false; };
  it("Matu keeps its winter hours: open in the morning, shut by evening, an hour later at weekends", () => {
    expect(getBusiness("wlc-0057")!.hrs).toContain("its Instagram, 25 November");
    expect(state("wlc-0057", "2026-12-10T08:00:00Z")).toBe(true);
    expect(state("wlc-0057", "2026-12-10T15:30:00Z")).toBe(false); // Thursday 17:30 in Cyprus
    expect(state("wlc-0057", "2026-12-12T15:30:00Z")).toBe(true); // Saturday 17:30
  });
  it("Sesoula Kalamaki in Kapparis is on holiday until the 23rd", () => {
    if (new Date().toISOString().slice(0, 10) > "2026-12-23") return;
    expect(getBusiness("wlc-0063")!.hrs).toMatch(/^Closed for holidays from 7 December to 23 December 2026/);
    expect(state("wlc-0063", "2026-12-10T12:00:00Z")).toBe(false);
  });
});

describe("read from the venues' own pages in Ayia Napa, 9 December", () => {
  it("four are closed and say whose word it is; Hard Rock Cafe is open", () => {
    for (const id of ["cy-00253", "cy-00240", "cy-00241", "cy-00189"]) {
      const b = getBusiness(id)!;
      expect(b.winter?.open, id).toBe(false);
      expect(b.hrs, id).toMatch(/\(its (Instagram|Facebook)/);
      expect(shutNow(b.hrs, b.winter, "2026-12-10"), id).toBe(true);
    }
    expect(getBusiness("cy-00223")!.winter).toEqual({ open: true, t: expect.stringContaining("its Instagram") });
  });
});
