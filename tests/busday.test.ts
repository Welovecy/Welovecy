import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { GET as poolGET } from "@/app/planner.json/route";
import { GET as stopsGET } from "@/app/stops-index.json/route";
import { reachIndex, stopTimes } from "@/lib/stopDir";
import { anyReach, busDay, busDayTwo, reaches, spread, walkable, type BusDay } from "@/lib/busDay";
import { stopsNear } from "@/lib/direct";
import { DEFAULT_CHOICE, TOWNS, eligible, seasonOf, visit, readShare, shareQuery, type PlanPlace } from "@/lib/planner";
import type { StopTimes } from "@/lib/busTimes";
import type { StopEntry } from "@/lib/here";
import { km } from "@/lib/geo";
import { timetableWednesday } from "./busDate";

const pool = (await poolGET().json()) as PlanPlace[];
const stops = (await stopsGET().json()) as StopEntry[];
const ix = reachIndex();
const DATE = timetableWednesday();
const season = { ...seasonOf(12), at: new Date(`${DATE}T07:00:00Z`) };

function days(from: [number, number], mins: number): BusDay[] {
  const home = { out: spread(ix, stopsNear(from, stops, 1.0, 60, true)), in: spread(ix, stopsNear(from, stops, 1.0, 60, false)) };
  const out: BusDay[] = [];
  for (const p of pool) {
    if (!eligible(p, DEFAULT_CHOICE, season) || km(from, p.ll) < 0.8 || km(from, p.ll) > 60) continue;
    const place = { in: stopsNear(p.ll, stops, 0.7, 4, false), out: stopsNear(p.ll, stops, 0.7, 4, true) };
    if (!anyReach(ix, home.out, place.in) || !anyReach(ix, place.out, home.in)) continue;
    const data: Record<string, StopTimes> = {};
    for (const s of [...home.out, ...home.in, ...place.in, ...place.out]) { const f = stopTimes(s.id); if (f) data[s.id] = f; }
    const d = busDay(p, visit(p, season), home, place, data, DATE, mins);
    if (d) out.push(d);
  }
  return out;
}

describe("a day out by bus", () => {
  it("knows which stops a bus joins without reading a timetable", () => {
    expect(ix.k.length).toBeGreaterThan(100);
    const some = Object.keys(ix.s)[0];
    expect(reaches(ix, some, some)).toBe(false);
  });
  it("finds days from the main towns, each with a bus there and a bus home the same day", () => {
    let found = 0;
    for (const t of TOWNS.filter((x) => ["Larnaca", "Limassol", "Paphos", "Nicosia"].includes(x.n))) {
      const list = days(t.ll, 9 * 60);
      found += list.length;
      for (const d of list) {
        expect(d.leave).toBeGreaterThanOrEqual(9 * 60);
        expect(d.out.at).toBeGreaterThanOrEqual(d.leave);
        expect(d.arrive).toBeGreaterThan(d.out.at);
        expect(d.stay).toBeGreaterThanOrEqual(45);
        expect(d.ret.at).toBeGreaterThan(d.arrive + d.stay - 1);
        expect(d.ret.at).toBeLessThanOrEqual(d.last.at); // never a bus that only runs tomorrow
        expect(d.home).toBeGreaterThan(d.ret.at);
        expect(d.home).toBeLessThan(27 * 60);
      }
    }
    expect(found).toBeGreaterThan(8);
  });
  it("offers nothing late at night rather than a trip with no way back", () => {
    for (const t of TOWNS) for (const d of days(t.ll, 22 * 60 + 30)) expect(d.ret.at).toBeLessThanOrEqual(d.last.at);
  });
});

describe("a second place on foot", () => {
  it("fits both visits and the walk there and back between the same two buses", () => {
    const t = TOWNS.find((x) => x.n === "Larnaca")!;
    const home = { out: spread(ix, stopsNear(t.ll, stops, 1.0, 60, true)), in: spread(ix, stopsNear(t.ll, stops, 1.0, 60, false)) };
    let made = 0;
    for (const p of pool) {
      if (!eligible(p, DEFAULT_CHOICE, season) || km(t.ll, p.ll) < 0.8) continue;
      const place = { in: stopsNear(p.ll, stops, 0.7, 3, false), out: stopsNear(p.ll, stops, 0.7, 3, true) };
      if (!anyReach(ix, home.out, place.in) || !anyReach(ix, place.out, home.in)) continue;
      const data: Record<string, StopTimes> = {};
      for (const s of [...home.out, ...home.in, ...place.in, ...place.out]) { const f = stopTimes(s.id); if (f) data[s.id] = f; }
      for (const q of walkable(p, pool.filter((x) => eligible(x, DEFAULT_CHOICE, season))).slice(0, 2)) {
        expect(q.g).not.toBe(p.g);
        expect(km(p.ll, q.ll)).toBeLessThanOrEqual(1.2);
        const d = busDayTwo(p, visit(p, season), q, visit(q, season), home, place, data, DATE, 9 * 60);
        if (!d) continue;
        made++;
        const x = d.extra!;
        expect(x.at).toBeGreaterThan(d.arrive);
        expect(x.at + x.stay + x.walk).toBeLessThanOrEqual(d.walkBack);
        expect(x.stay).toBeGreaterThanOrEqual(20);
        expect(d.ret.at).toBeLessThanOrEqual(d.last.at);
      }
    }
    expect(made).toBeGreaterThan(0);
  });
});

describe("a plan as a link", () => {
  it("round-trips ids, town and choices, and never carries a position", () => {
    const q = shareQuery(["pl-kourion", "att-kyriazis-museum"], "Paralimni", { ...DEFAULT_CHOICE, who: "Family", bus: true });
    expect(q).not.toMatch(/\d{2}\.\d{3}/);
    expect(readShare("?" + q)).toEqual({ ids: ["pl-kourion", "att-kyriazis-museum"], town: "Paralimni", c: { who: "Family", mood: "Surprise me", time: "Half day", bus: true } });
    expect(readShare("?p=<script>,../x&w=Nobody")).toBeNull();
    expect(readShare("?utm_source=share")).toBeNull();
    expect(readShare("?p=a1,b2,c3,d4,e5")!.ids.length).toBe(3);
  });
});
