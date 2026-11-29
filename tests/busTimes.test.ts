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

import { liveMap, lateText } from "@/lib/busTimes";
import { decodeTripUpdates } from "@/lib/gtfsrt";

describe("live delays", () => {
  const S: StopTimes = { d0: "2026-12-01", svc: { "4:wk": "1" }, r: [["101", "Protaras", "OSEA", "", { "4:wk": "580 600 620" }]] };
  it("moves a late bus and keeps one that is due after its timetable time", () => {
    const live = liveMap([["8017", "101", 580, 900]]); // the 09:40 is 15 min late
    const d = nextDepartures({ "bus-4-8017": S }, "2026-12-01", 590, 3, 600, live);
    expect(d.map((x) => [x.at, x.late])).toEqual([[580, 15], [600, undefined], [620, undefined]]);
  });
  it("words delays", () => {
    expect(lateText(0)).toBe("on time");
    expect(lateText(3)).toBe("3 min late");
    expect(lateText(-2)).toBe("2 min early");
  });
});

// a tiny GTFS-RT message built by hand
const vi = (n: bigint) => { const o: number[] = []; let v = n < 0n ? n + (1n << 64n) : n; do { let b = Number(v & 127n); v >>= 7n; if (v) b |= 128; o.push(b); } while (v); return o; };
const fld = (f: number, w: number, body: number[]) => [...vi(BigInt(f * 8 + w)), ...(w === 2 ? vi(BigInt(body.length)) : []), ...body];
const s = (x: string) => [...new TextEncoder().encode(x)];
describe("GTFS-RT reader", () => {
  it("reads stop, route, scheduled time and a negative delay", () => {
    const ste = [...fld(1, 0, vi(-60n)), ...fld(2, 0, vi(1796000000n))];
    const stu = [...fld(3, 2, ste), ...fld(4, 2, s("8017"))];
    const tu = [...fld(1, 2, fld(5, 2, s("40010011"))), ...fld(2, 2, stu)];
    const msg = [...fld(1, 2, [...fld(1, 2, s("2.0")), ...fld(3, 0, vi(1796000100n))]), ...fld(2, 2, [...fld(1, 2, s("e1")), ...fld(3, 2, tu)])];
    expect(decodeTripUpdates(new Uint8Array(msg))).toEqual({ t: 1796000100, u: [{ stop: "8017", route: "40010011", sched: 1796000060, delay: -60 }] });
  });
});
