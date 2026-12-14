import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { cardsFrom, runTool } from "@/lib/ask/tools";
import { planPool } from "@/lib/plannerPool";
import { DEFAULT_CHOICE, TOWNS, makePlan, readShare, seasonOf } from "@/lib/planner";
import { timetableWednesday } from "./busDate";

const WED = timetableWednesday();

type Out = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const ctx = { base: null, here: null };

describe("Aphrodite plans a day with the planner's own rules", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${WED}T08:00:00Z`)); }); // Wednesday, 10:00 in Cyprus
  afterAll(() => { vi.useRealTimers(); });

  it("gives the same stops as the planner page for the same choices", async () => {
    let checked = 0;
    for (const t of TOWNS) {
      const out = (await runTool("day_plan", { place: t.n }, ctx)) as Out;
      if (out.error) continue; // "Polis and Latchi" is our label, not a name she resolves
      const plan = makePlan(planPool(), DEFAULT_CHOICE, { ...seasonOf(12), at: new Date() }, t.ll, 7, new Set());
      if (!plan) continue;
      checked++;
      // a town by name is its centre, which can sit a little off the planner's own: the shape of the day must still agree
      expect(out.stops.length).toBe(plan.stops.length);
      const sent = readShare(new URL(/\]\((https:[^)]+)\)/.exec(out.how_to_answer)![1]).search)!;
      expect(sent.ids).toEqual(out.stops.map((s: Out) => planPool().find((p) => p.n === s.n)!.i));
      expect(sent.town).toBeTruthy();
      expect(out.how_to_answer).not.toMatch(/\d{2}\.\d{4}/); // never a position in the link
    }
    expect(checked).toBeGreaterThanOrEqual(6);
  });
  it("never calls a stop free unless the planner does, and never gives a price", async () => {
    const out = (await runTool("day_plan", { place: "Limassol", time: "Full day", mood: "Explore" }, ctx)) as Out;
    expect(out.stops.length).toBeGreaterThan(1);
    for (const s of out.stops as Out[]) {
      const p = planPool().find((x) => x.n === s.n)!;
      expect(s.entry.startsWith("Free to enter")).toBe(!!p.free);
      expect(JSON.stringify(s)).not.toMatch(/€\s?\d/);
      expect(s.link).toMatch(/^https:\/\/welovecy\.com\//);
    }
    expect(cardsFrom("day_plan", out).length).toBe(out.stops.length);
  });
  it("by bus, gives a bus out, a bus home and the last bus back", async () => {
    const out = (await runTool("day_plan", { place: "Larnaca", by_bus: true }, ctx)) as Out;
    expect(out.by_bus).toBe(true);
    expect(out.day).toBe("today");
    expect(out.bus_out.route).toBeTruthy();
    expect(out.bus_back.leaves > out.stops[0].arrive).toBe(true);
    expect(out.last_bus_back.leaves).toMatch(/^\d\d:\d\d$/);
    expect(out.taxi_if_missed).toMatch(/€\d+–\d+ \(estimate\)/);
    expect(readShare(new URL(/\]\((https:[^)]+)\)/.exec(out.how_to_answer)![1]).search)!.c.bus).toBe(true);
  });
  it("after mid-afternoon a bus day is tomorrow's, and says so", async () => {
    vi.setSystemTime(new Date(`${WED}T15:30:00Z`));
    const out = (await runTool("day_plan", { place: "Paphos", by_bus: true }, ctx)) as Out;
    expect(out.day).toBe("tomorrow");
    expect(out.how_to_answer).toMatch(/tomorrow/);
    vi.setSystemTime(new Date(`${WED}T08:00:00Z`));
  });
  it("asks where they are staying when it cannot tell, and stays out of the north", async () => {
    expect(((await runTool("day_plan", { place: "" }, ctx)) as Out).error).toMatch(/staying/);
    expect(((await runTool("day_plan", { place: "Kyrenia" }, ctx)) as Out).stops).toBeUndefined();
  });
});
