import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { dayFromSaved, myDayHref, DAY_MAX } from "@/lib/myDay";
import { planPool } from "@/lib/plannerPool";
import { eligible, DEFAULT_CHOICE, readShare, seasonOf } from "@/lib/planner";
import { km } from "@/lib/geo";

const pool = planPool();
const july = { ...seasonOf(7), at: new Date("2026-07-08T09:00:00Z") };
const dec = { ...seasonOf(12), at: new Date("2026-12-09T09:00:00Z") };

describe("a day from saved places", () => {
  it("uses only saved places the planner would offer today, three at most, close together", () => {
    const hrefs = pool.filter((p) => p.d === "paphos").slice(0, 12).map((p) => p.h);
    const d = dayFromSaved(pool, hrefs, july)!;
    expect(d.ids.length).toBeGreaterThan(0);
    expect(d.ids.length).toBeLessThanOrEqual(DAY_MAX);
    const stops = d.ids.map((i) => pool.find((p) => p.i === i)!);
    for (const p of stops) { expect(hrefs).toContain(p.h); expect(eligible(p, DEFAULT_CHOICE, july)).toBe(true); expect(km(stops[0].ll, p.ll)).toBeLessThanOrEqual(30); }
    expect(d.town).toBe("Paphos");
  });
  it("never offers a place that is out of season, and says so by returning nothing", () => {
    const summer = pool.filter((p) => p.season);
    expect(summer.length).toBeGreaterThan(0);
    expect(dayFromSaved(pool, summer.map((p) => p.h), dec)).toBeNull();
    expect(dayFromSaved(pool, ["/listing/cy-00001", "/nowhere"], july)).toBeNull();
  });
  it("starts nearest to where they are staying", () => {
    const hrefs = pool.filter((p) => p.g === "beach").map((p) => p.h);
    const protaras: [number, number] = [35.0125, 34.0583];
    const first = pool.find((p) => p.i === dayFromSaved(pool, hrefs, july, protaras)!.ids[0])!;
    expect(km(protaras, first.ll)).toBeLessThan(5);
  });
  it("makes a link the planner reads back, with a town name and never a position", () => {
    const href = myDayHref(["a-1", "b-2", "c-3", "d-4"], "Ayia Napa");
    expect(href).toBe("/today?p=a-1,b-2,c-3&f=Ayia%20Napa&mine=1");
    expect(readShare(href.split("?")[1])!.ids).toEqual(["a-1", "b-2", "c-3"]);
    expect(href).not.toMatch(/\d\d\.\d/);
  });
});
