import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { dayFacts, dayLong, isDay, morningFacts } from "@/lib/morning";
import { ogFor } from "@/lib/og";

describe("Cyprus this morning", () => {
  it("knows a real date from anything else", () => {
    expect(isDay("2026-12-10")).toBe(true);
    for (const x of ["today", "2026-13-40x", "10-12-2026", "", "2026-12-10/../x"]) expect(isDay(x)).toBe(false);
  });
  it("gives a December day a late sunrise, an early sunset and a cool sea", () => {
    const f = dayFacts("2026-12-10");
    expect(f.rise).toMatch(/^06:[3-5]\d$/);
    expect(f.set).toMatch(/^16:[2-4]\d$/);
    expect(f.sea).toBe(19);
    const j = dayFacts("2027-06-21");
    expect(j.set > "19:45").toBe(true);
    expect(j.sea).toBe(24);
  });
  it("lists duty pharmacies, fuel and what is on, short events first", () => {
    const f = morningFacts("2026-12-12");
    expect(f.duty.n).toBeGreaterThan(10);
    expect(f.fuel.fuels.u95.avg).toBeGreaterThan(1);
    expect(f.on.length).toBeGreaterThan(3);
    expect(f.on[0].name).toMatch(/CyHerbia|Forest Market/);
  });
  it("draws a card that is true of its date on any day it is drawn", () => {
    const c = ogFor("/morning/2026-12-25");
    expect(c.title).toBe(dayLong("2026-12-25"));
    expect(c.title).toBe("Friday 25 December");
    expect(c.chips).toHaveLength(3);
    expect(c.chips.join(" ")).not.toMatch(/€|pharmac/i);
    expect(ogFor("/morning/nonsense").title).toBe("Cyprus this morning");
  });
});
