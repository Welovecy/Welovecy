import { describe, expect, it } from "vitest";
import { clockText, cyClock, nextDepartures, whenText, type StopTimes } from "@/lib/busTimes";

const A: StopTimes = {
  d0: "2026-12-01",
  svc: { "4:wk": "1100", "4:sun": "0010" },
  r: [
    ["101", "Protaras", "OSEA", "", { "4:wk": "360 600 1430 1450", "4:sun": "700" }],
    ["102", "Ayia Napa", "OSEA", "", { "4:wk": "610" }],
  ],
};

describe("next buses", () => {
  it("lists the next departures in order", () => {
    const d = nextDepartures({ s: A }, "2026-12-01", 590, 3);
    expect(d.map((x) => `${x.route}@${x.at}`)).toEqual(["101@600", "102@610", "101@1430"]);
  });
  it("shows yesterday's after-midnight trip and tomorrow's first bus", () => {
    const d = nextDepartures({ s: A }, "2026-12-02", 0, 10);
    expect(d[0].at).toBe(10); // 24:10 from the day before
    const late = nextDepartures({ s: A }, "2026-12-02", 1445, 3);
    expect(late.map((x) => x.at)).toEqual([1450, 1440 + 700]);
  });
  it("counts the same bus once across a pair of stops", () => {
    expect(nextDepartures({ a: A, b: A }, "2026-12-01", 590, 10).filter((x) => x.at === 600)).toHaveLength(1);
  });
  it("returns nothing outside the timetable", () => {
    expect(nextDepartures({ s: A }, "2027-03-01", 0)).toEqual([]);
  });
  it("words times", () => {
    expect(whenText(600, 600)).toBe("Now");
    expect(whenText(606, 600)).toBe("in 6 min");
    expect(whenText(875, 600)).toBe("14:35");
    expect(whenText(1440 + 370, 1300)).toBe("Tomorrow 06:10");
    expect(clockText(1450)).toBe("00:10");
  });
  it("reads the Cyprus clock", () => {
    expect(cyClock(new Date("2026-12-01T22:30:00Z"))).toEqual({ date: "2026-12-02", mins: 30 });
  });
});
