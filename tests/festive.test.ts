import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { BUSINESSES } from "../src/lib/data";
import { FESTIVE, liveByArea, liveOffers, offerLive, seasonOver, whenOf } from "../src/lib/festive";
import { getUpdate } from "../src/lib/updates";

describe("festive hotel offers", () => {
  it("all 14 hotels on the Association's listing are here, each matched to a page of ours", () => {
    expect(FESTIVE.hotels.length).toBe(14);
    const ids = new Set(BUSINESSES.map((b) => b.i));
    for (const h of FESTIVE.hotels) { expect(ids.has(h.id), h.name).toBe(true); expect(h.links.length, h.name).toBeGreaterThan(0); expect(h.offers.length, h.name).toBeGreaterThan(0); }
    expect(new Set(FESTIVE.hotels.map((h) => h.id)).size).toBe(14);
  });
  it("every offer has a day inside the season, and every price says what it is for", () => {
    for (const h of FESTIVE.hotels) for (const o of h.offers) {
      expect(o.on, h.name).toMatch(/^202[67]-(12|01)-\d\d$/);
      expect((o.to ?? o.on) < FESTIVE.until, `${h.name}: ${o.t}`).toBe(true);
      if (o.to) expect(o.to > o.on).toBe(true);
      if (o.price && /€/.test(o.price)) expect(o.price, `${h.name}: ${o.t}`).toMatch(/adult|child|person|room|for two|hotel|charge|more/i);
      expect(`${o.t} ${o.price ?? ""} ${o.note ?? ""}`).not.toMatch(/—/);
    }
  });
  it("links go to the Association's brochures, the hotel's own site or a named news source", () => {
    for (const h of FESTIVE.hotels) for (const l of h.links) expect(l.u, h.name).toMatch(/^https:\/\//);
    for (const h of FESTIVE.hotels) expect(h.links.some((l) => l.u.startsWith("https://pasyxe.com/christmasoffers/")), h.name).toBe(true);
  });
  it("an offer goes when its day is over in Cyprus, a hotel goes with its last offer, and the season ends on the cutoff", () => {
    const adams = FESTIVE.hotels.find((h) => h.id === "cy-00011")!;
    const eve = adams.offers.find((o) => o.t.startsWith("Christmas Eve"))!;
    expect(offerLive(eve, "2026-12-08")).toBe(true);
    expect(offerLive(eve, "2026-12-24")).toBe(true);
    expect(offerLive(eve, "2026-12-25")).toBe(false);
    const movies = adams.offers.find((o) => o.to === "2027-01-02")!;
    expect(offerLive(movies, "2027-01-02")).toBe(true);
    expect(offerLive(movies, "2027-01-03")).toBe(false);
    expect(liveOffers(adams, "2027-01-03")).toEqual([]);
    expect(liveByArea("2027-01-02").flatMap((g) => g.hotels).some((h) => h.id === "cy-00011")).toBe(true);
    expect(liveByArea("2027-01-03").flatMap((g) => g.hotels).some((h) => h.id === "cy-00011")).toBe(false);
    expect(liveByArea("2026-12-08").flatMap((g) => g.hotels).length).toBe(14);
    expect(seasonOver("2027-01-06")).toBe(false);
    expect(seasonOver("2027-01-07")).toBe(true);
    expect(liveByArea("2027-01-07")).toEqual([]);
    expect(offerLive(eve, "2027-12-01")).toBe(false);
  });
  it("the tree lighting at Minthis carries its new date", () => {
    const m = FESTIVE.hotels.find((h) => h.name.startsWith("Minthis"))!;
    expect(m.offers[0].on).toBe("2026-12-13");
    expect(whenOf(m.offers[0])).toBe("Sun 13 Dec");
  });
  it("the Island Update exists and expires with the season", () => {
    const u = getUpdate(FESTIVE.slug)!;
    expect(u).toBeTruthy();
    expect(u.expires?.slice(0, 10)).toBe(FESTIVE.until);
  });
});

import { runTool } from "../src/lib/ask/tools";
describe("Aphrodite's festive_offers", () => {
  it("answers by area, and says so when we hold nothing there", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-10T10:00:00Z"));
    const p = await runTool("festive_offers", { area: "Paphos" }, {} as any) as any;
    expect(p.hotels.length).toBe(8);
    expect(p.hotels.every((h: any) => h.area === "Paphos" && h.offers.length)).toBe(true);
    expect(p.page).toContain("/updates/christmas-new-year-hotel-offers-2026");
    const l = await runTool("festive_offers", { area: "Limassol" }, {} as any) as any;
    expect(l.hotels).toBeUndefined();
    expect(l.none_in).toBe("Limassol");
    vi.setSystemTime(new Date("2027-01-08T10:00:00Z"));
    expect((await runTool("festive_offers", {}, {} as any) as any).ended).toBe(true);
    vi.useRealTimers();
  });
});
