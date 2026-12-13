import { describe, expect, it } from "vitest";
import raw from "../data/offers.json";
import { daysText, offerState, passCode, usable, whenText, type Offer } from "../src/lib/offers";

const o: Offer = { id: "t", biz: "x", title: "20% off food", what: "Food only.", days: [1, 2, 3, 4], from: "17:00", to: "19:30", start: "2026-12-01", end: "2027-03-31" };
const at = (iso: string) => new Date(iso); // Cyprus is UTC+2 in winter

describe("We Love Cyprus offers", () => {
  it("never shows a sample offer on the live site", () => {
    const all = (raw as { offers: Offer[] }).offers;
    expect(usable(all, true).some((x) => x.sample)).toBe(false);
    expect(usable(all, false).length).toBe(all.length);
  });
  it("knows when an offer is on, by the Cyprus clock", () => {
    expect(offerState(o, at("2026-12-14T16:00:00Z"))).toBe("now");      // Monday 18:00
    expect(offerState(o, at("2026-12-14T12:00:00Z"))).toBe("later");    // Monday 14:00
    expect(offerState(o, at("2026-12-14T18:00:00Z"))).toBe("notToday"); // Monday 20:00, over for today
    expect(offerState(o, at("2026-12-13T16:00:00Z"))).toBe("notToday"); // Sunday
    expect(offerState(o, at("2026-11-30T16:00:00Z"))).toBe("soon");
    expect(offerState(o, at("2027-04-01T16:00:00Z"))).toBe("ended");
  });
  it("says the days plainly", () => {
    expect(whenText(o)).toBe("Mon to Thu, 17:00 to 19:30");
    expect(daysText([0, 1, 2, 3, 4, 5, 6])).toBe("Every day");
    expect(daysText([5, 6, 0])).toBe("Fri to Sun");
    expect(daysText([1, 3])).toBe("Mon and Wed");
  });
  it("gives one code per offer per day", () => {
    const a = passCode("t", "2026-12-14");
    expect(a).toMatch(/^[A-Z2-9]{5}$/);
    expect(passCode("t", "2026-12-14")).toBe(a);
    expect(passCode("t", "2026-12-15")).not.toBe(a);
    expect(passCode("u", "2026-12-14")).not.toBe(a);
  });
});
