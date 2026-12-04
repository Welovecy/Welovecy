import { describe, expect, it } from "vitest";
import { down5, leaveTimes, lastToday } from "../src/lib/leaveBy";
import type { StopTimes } from "../src/lib/busTimes";

const stop: StopTimes = { d0: "2026-12-01", svc: { a: "1".repeat(60) }, r: [["631", "Paphos Harbour Station", "OSYPA", "0000FF", { a: "915 1015 1135 1170 1295" }]] };
const near = [{ id: "s1", n: "Petra tou Romiou", ll: [34.665, 32.628] as [number, number], d: 0.21 }];

describe("leave by", () => {
  it("rounds down to the 5 minutes", () => { expect(down5(1009)).toBe(1005); expect(down5(1010)).toBe(1010); });
  it("gives the time to leave for the 16:55 bus with a 3 minute walk", () => {
    const l = leaveTimes(near, { s1: stop }, "2026-12-09", 1000);
    expect(l[0].at).toBe(1015);
    expect(l[0].walk).toBe(3);
    expect(l[0].by).toBe(1005); // 16:55 - 3 walk - 3 spare = 16:49, so 16:45
  });
  it("drops a bus you can no longer reach on foot", () => {
    const l = leaveTimes(near, { s1: stop }, "2026-12-09", 1013);
    expect(l[0].at).toBe(1135);
  });
  it("always keeps the next airport bus in the list", () => {
    const busy: StopTimes = { d0: "2026-12-01", svc: { a: "1".repeat(60) }, r: [["417", "Papaflessa", "X", "000000", { a: "1001 1002 1003 1004" }], ["425", "Larnaka Airport", "X", "000000", { a: "986" }]] };
    const far = [{ ...near[0], d: 0.61 }];
    const l = leaveTimes(far, { s1: busy }, "2026-12-09", 940, 3);
    expect(l.map((d) => d.route)).toContain("425");
    expect(l.find((d) => d.air)!.by).toBe(970); // 16:26 - 9 walk - 3 spare = 16:14, so 16:10
  });
  it("finds the last bus of the day", () => {
    expect(lastToday(near, { s1: stop }, "2026-12-09", 1000).map((d) => d.at)).toEqual([1295]);
  });
});
