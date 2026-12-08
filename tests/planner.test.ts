import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { GET } from "@/app/planner.json/route";
import { todayHours } from "@/lib/openNow";
import { BUDGET, DEFAULT_CHOICE, MOOD, TIME, TOWNS, WHO, eligible, makePlan, seasonOf, timeline, type Choice, type PlanPlace } from "@/lib/planner";

const all = (await GET().json()) as PlanPlace[];
const winter = seasonOf(12), summer = seasonOf(7);
const pool = all;

describe("day planner", () => {
  it("has a real pool to choose from, every place with a pin and a page", () => {
    expect(all.length).toBeGreaterThan(300);
    for (const p of all) { expect(p.ll.length, p.n).toBe(2); expect(p.h, p.n).toMatch(/^\/(listing|places)\//); expect(p.m, p.n).toBeGreaterThan(0); }
    expect(new Set(all.map((p) => p.i)).size).toBe(all.length);
  });
  it("never offers boats, waterparks or summer shows in winter", () => {
    const seasonal = all.filter((p) => p.season);
    expect(seasonal.length).toBeGreaterThan(10);
    for (const p of seasonal) { expect(eligible(p, DEFAULT_CHOICE, winter), p.n).toBe(false); }
    expect(seasonal.some((p) => eligible(p, { ...DEFAULT_CHOICE, who: "Friends" }, summer))).toBe(true);
  });
  it("keeps Protaras and Ayia Napa to open-air places until they reopen in April", () => {
    const resort = all.filter((p) => p.d === "protaras" || p.d === "ayianapa");
    for (const p of resort.filter((x) => eligible(x, DEFAULT_CHOICE, winter))) expect(p.g === "beach" || p.g === "trail" || (p.free === 1 && !p.indoor), p.n).toBe(true);
    expect(resort.filter((p) => eligible(p, DEFAULT_CHOICE, seasonOf(4))).some((p) => p.indoor)).toBe(true);
  });
  it("free means free, rain means indoors, and a family is not sent to a spa, a winery or a hard trail", () => {
    for (const p of all) {
      if (eligible(p, { ...DEFAULT_CHOICE, free: true }, summer)) expect(p.free, p.n).toBe(1);
      if (eligible(p, { ...DEFAULT_CHOICE, rain: true }, summer)) expect(p.indoor, p.n).toBe(1);
      if (eligible(p, { ...DEFAULT_CHOICE, who: "Family" }, summer)) { expect(p.adult, p.n).toBeUndefined(); expect(p.grade, p.n).not.toBe(3); }
    }
  });
  it("gives a day that fits the time from every town, for every who, mood and time, in winter", () => {
    let none = 0, n = 0;
    for (const town of TOWNS) for (const who of WHO) for (const mood of MOOD) for (const time of TIME) {
      const c: Choice = { who, mood, time, free: false, rain: false }; n++;
      const plan = makePlan(all, c, winter, town.ll, 7, new Set());
      if (!plan) { none++; continue; }
      expect(plan.stops.length).toBeLessThanOrEqual(BUDGET[time][1]);
      expect(new Set(plan.stops.map((p) => p.g)).size).toBe(plan.stops.length);
      expect(timeline(plan, winter, town.ll, town.n).total, `${town.n} ${who} ${mood} ${time}`).toBeLessThanOrEqual(BUDGET[time][0] + 20);
    }
    // a few corners are honestly empty (a two-hour food stop from a winter resort); most must work
    expect(none / n).toBeLessThan(0.12);
  });
});

describe("where a day starts", () => {
  it("offers towns beyond the main eight, Paralimni among them, never one twice", async () => {
    const { planTowns } = await import("@/lib/planTowns");
    const { TOWNS } = await import("@/lib/planner");
    const more = planTowns(), names = more.map((x) => x.n);
    expect(names).toContain("Paralimni");
    expect(names).toContain("Deryneia");
    expect(new Set(names).size).toBe(names.length);
    for (const t of TOWNS) expect(names).not.toContain(t.n);
    for (const n of ["Not specified", "Larnaca Airport", "Marina", "Yermasoyia"]) expect(names).not.toContain(n);
    // Republic of Cyprus only: nothing north of the line, and every centre on the island
    for (const t of more) { expect(t.ll[0]).toBeGreaterThan(34.5); expect(t.ll[0]).toBeLessThan(35.25); expect(t.ll[1]).toBeGreaterThan(32.2); expect(t.ll[1]).toBeLessThan(34.1); expect(t.d).toBeTruthy(); }
  });
  it("reads a saved start only when it is a whole town centre", async () => {
    const { savedStart } = await import("@/lib/planner");
    expect(savedStart({ town: "Paphos" })?.d).toBe("paphos");
    expect(savedStart({ town: "Paralimni", at: { n: "Paralimni", d: "protaras", ll: [35.04, 33.98] } })?.n).toBe("Paralimni");
    expect(savedStart({ town: "Paralimni" })).toBeNull();
    expect(savedStart({ town: "Paralimni", at: { n: "Sotira", d: "protaras", ll: [35.03, 33.95] } })).toBeNull();
    expect(savedStart(null)).toBeNull();
  });
});

describe("opening days", () => {
  it("never plans a place on a day its own hours say it is closed", () => {
    const withHours = pool.filter((p) => p.ho);
    expect(withHours.length).toBeGreaterThan(40);
    const kourionMuseum = pool.find((p) => p.i === "pl-kourion-museum")!; // Monday to Friday
    expect(kourionMuseum.ho).toBeTruthy();
    const sat = new Date("2026-12-12T09:00:00Z"), tue = new Date("2026-12-15T09:00:00Z");
    expect(eligible(kourionMuseum, DEFAULT_CHOICE, { ...winter, at: sat })).toBe(false);
    expect(eligible(kourionMuseum, DEFAULT_CHOICE, { ...winter, at: tue })).toBe(true);
    for (const seed of [1, 2, 3, 4, 5]) for (const t of TOWNS) {
      const plan = makePlan(pool, { ...DEFAULT_CHOICE, time: "Full day" }, { ...winter, at: sat }, t.ll, seed, new Set());
      for (const p of plan?.stops ?? []) if (p.ho) expect(todayHours(p.ho, sat, true)).not.toEqual([]);
    }
  });
  it("treats a day the hours leave out as closed, and stays out of the way on a public holiday", () => {
    const kyriazis = pool.find((p) => p.i === "att-kyriazis-museum")!; // Wednesday and Saturday mornings
    expect(eligible(kyriazis, DEFAULT_CHOICE, { ...winter, at: new Date("2026-12-10T09:00:00Z") })).toBe(false); // a Thursday
    expect(eligible(kyriazis, DEFAULT_CHOICE, { ...winter, at: new Date("2026-12-12T09:00:00Z") })).toBe(true); // a Saturday
    expect(eligible(kyriazis, DEFAULT_CHOICE, { ...winter, at: new Date("2026-12-25T09:00:00Z") })).toBe(true); // we cannot say: the card tells them to check
    expect(kyriazis.free).toBe(1);
  });
  it("keeps a resort place that its own hours say is open today, even in winter", () => {
    const thalassa = pool.find((p) => p.i === "att-thalassa-museum")!;
    expect(thalassa.d).toBe("ayianapa");
    expect(pool.filter((p) => /Thalassa.*Museum/.test(p.n)).length).toBe(1);
    expect(eligible(thalassa, DEFAULT_CHOICE, { ...winter, at: new Date("2026-12-09T09:00:00Z") })).toBe(true); // Wednesday
    expect(eligible(thalassa, DEFAULT_CHOICE, { ...winter, at: new Date("2026-12-13T09:00:00Z") })).toBe(false); // Sunday, closed October to May
    expect(eligible(thalassa, DEFAULT_CHOICE, winter)).toBe(false); // no date, no promise
  });
  it("says free only from a confirmed Admission row or open ground", () => {
    expect(pool.find((p) => p.i === "pl-kourion-museum")!.free).toBe(1); // Admission: Free.
    expect(pool.find((p) => p.i === "pl-kourion")!.free).toBeUndefined(); // ticketed
    expect(pool.find((p) => p.i === "pl-paphos-castle")!.free).toBeUndefined(); // the harbour is open, the castle has a ticket
    expect(pool.find((p) => p.i === "pl-kykkos")!.free).toBeUndefined(); // "Monastery free. Museum €5": not a plain free
  });
});
