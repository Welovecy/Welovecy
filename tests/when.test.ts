import { describe, expect, it } from "vitest";
import { whenClock } from "@/lib/busTimes";

const now = { date: "2026-12-02", mins: 21 * 60 + 49 }; // Wednesday, 21:49
describe("travel time in words", () => {
  it("now and empty mean now", () => { expect(whenClock("", now)).toBeNull(); expect(whenClock("now", now)).toBeNull(); });
  it("tomorrow starts with the first buses", () => expect(whenClock("tomorrow", now)).toEqual({ date: "2026-12-03", mins: 300 }));
  it("tomorrow 9am", () => expect(whenClock("tomorrow 9am", now)).toEqual({ date: "2026-12-03", mins: 540 }));
  it("a weekday and a time", () => expect(whenClock("saturday 14:30", now)).toEqual({ date: "2026-12-05", mins: 870 }));
  it("same weekday means next week", () => expect(whenClock("wednesday 10:00", now)?.date).toBe("2026-12-09"));
  it("a time today", () => expect(whenClock("21:15", now)).toEqual({ date: "2026-12-02", mins: 1275 }));
  it("an exact date", () => expect(whenClock("2026-12-24 08:00", now)).toEqual({ date: "2026-12-24", mins: 480 }));
  it("tomorrow morning", () => expect(whenClock("tomorrow morning", now)).toEqual({ date: "2026-12-03", mins: 480 }));
});
