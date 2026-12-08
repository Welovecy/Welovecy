import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { BUSINESSES } from "../src/lib/data";
import { TOWNS } from "../src/lib/planner";
import { planPool } from "../src/lib/plannerPool";
import { eatNear, eventsTonight, isEvening, sunsetSpot, type EatSpot } from "../src/lib/tonight";

const KINDS = new Set(["restaurant", "taverna", "bar", "pub", "beachbar"]);
const spots: EatSpot[] = BUSINESSES.filter((b) => b.vt && KINDS.has(b.vt) && b.ll && !b.pr).map((b) => [b.ll![0], b.ll![1], b.n, b.vt!, b.i]);

describe("tonight", () => {
  it("the evening runs from four until the small hours", () => {
    expect(isEvening(15 * 60 + 59)).toBe(false);
    expect(isEvening(16 * 60)).toBe(true);
    expect(isEvening(60)).toBe(true);
    expect(isEvening(9 * 60)).toBe(false);
  });
  it("only places with an exact pin are offered, and a walk is never more than about 15 minutes", () => {
    for (const t of TOWNS) {
      const e = eatNear(spots, t.ll);
      for (const x of [...e.eat, ...e.drink]) {
        if (e.walkable) { expect(x.km).toBeLessThanOrEqual(1.2); expect(x.walk).toBeGreaterThan(0); expect(x.taxi).toBeUndefined(); }
        else { expect(x.drive).toBeGreaterThan(0); expect(x.taxi![0]).toBeGreaterThanOrEqual(15); expect(x.taxi![1]).toBeGreaterThan(x.taxi![0]); }
      }
      expect(e.eat.length).toBeLessThanOrEqual(6);
    }
  });
  it("the main towns have somewhere to eat within a walk, nearest first, restaurants and tavernas only", () => {
    for (const n of ["Paphos", "Limassol", "Larnaca", "Nicosia", "Ayia Napa"]) {
      const e = eatNear(spots, TOWNS.find((t) => t.n === n)!.ll);
      expect(e.walkable, n).toBe(true);
      expect(e.eat.every((x) => x.kind === "Restaurant" || x.kind === "Taverna"), n).toBe(true);
      expect(e.eat.map((x) => x.km)).toEqual([...e.eat.map((x) => x.km)].sort((a, b) => a - b));
    }
  });
  it("with nothing in walking distance it gives the nearest by car with a taxi range", () => {
    const e = eatNear(spots, [34.9226, 32.8776]); // Troodos square
    if (!e.walkable) for (const x of e.eat) expect(x.taxi).toBeTruthy();
    expect(eatNear([], [34.9, 33.6])).toEqual({ walkable: false, eat: [], drink: [] });
  });
  it("the sunset spot is open-air and close", () => {
    const pool = planPool();
    for (const t of TOWNS) {
      const s = sunsetSpot(pool, t.ll);
      if (s) { expect(s.p.indoor).toBeFalsy(); expect(s.p.g).toBe("beach"); expect(s.walk ?? s.drive).toBeGreaterThan(0); }
    }
    expect(sunsetSpot(pool, TOWNS.find((t) => t.n === "Paphos")!.ll)).toBeTruthy();
  });
  it("an event is only on tonight's card when it is near enough to go to, nearest first", () => {
    const paphos = TOWNS.find((t) => t.n === "Paphos")!.ll;
    const ev = [
      { id: "far", name: "Hill village", town: "Statos", district: "paphos", ll: [34.886, 32.63] as [number, number] },
      { id: "near", name: "Harbour", town: "Paphos", district: "paphos", ll: [34.754, 32.408] as [number, number] },
      { id: "town", name: "Geroskipou", town: "Geroskipou", district: "paphos", ll: [34.762, 32.452] as [number, number] },
      { id: "nowhere", name: "Unplaced", town: "Somewhere", district: "paphos" },
      { id: "island", name: "Epiphany", town: "Across the island", district: "all" },
      { id: "other", name: "Larnaca", town: "Larnaca", district: "larnaca", ll: [34.9167, 33.6292] as [number, number] },
    ];
    const got = eventsTonight(ev, paphos);
    expect(got.map((x) => x.e.id)).toEqual(["near", "town"]);
    expect(got[0].walk).toBeGreaterThan(0);
    expect(got[1].drive).toBeGreaterThan(0);
    expect(eventsTonight([{ ...ev[1], ap: 1 as const }], paphos)[0].walk).toBeUndefined(); // a town-centre estimate never gives a walk
    expect(eventsTonight([ev[0], ev[3], ev[4]], paphos).map((x) => x.e.id)).toEqual(["island"]);
  });
});
