import { describe, expect, it } from "vitest";
import raw from "./fixtures/fids.json";
import { findFlights, normalise, stateOf, stateText } from "../src/lib/flights";

const b = normalise("LCA", raw, 0);
describe("flight board", () => {
  it("folds codeshares into the operating flight", () => {
    expect(b.departures.map((f) => f.no)).toEqual(["A3 903", "OS 832", "U2 8698"]);
    expect(b.departures[0].also).toEqual(["CY 4903"]);
  });
  it("states a delay only from a revised time", () => {
    const f = b.departures[0];
    expect(f.delay).toBe(35); expect(f.state).toBe("delayed"); expect(stateText(f, "dep")).toBe("Delayed, now 17:01");
  });
  it("never calls a timetable-only flight on time", () => {
    const f = b.departures[2];
    expect(f.no).toBe("U2 8698"); expect(stateText(f, "dep")).toBe("Scheduled");
    expect(stateOf("Unknown", undefined, false, "dep")).toBe("scheduled");
  });
  it("shows cancellations and landings", () => {
    expect(stateText(b.departures[1], "dep")).toBe("Cancelled");
    expect(stateText(b.arrivals[0], "arr")).toBe("Landed 14:02"); expect(b.arrivals[0].belt).toBe("3");
  });
  it("folds a second number for the same airline and minute, even without an airport code", () => {
    const t = { utc: "2026-12-04 16:00Z", local: "2026-12-04 18:00+02:00" };
    const x = normalise("LCA", { arrivals: [
      { movement: { airport: { name: "Malta" }, scheduledTime: t, quality: ["Basic", "Live"] }, number: "EK 2900", status: "Expected", airline: { name: "Emirates" } },
      { movement: { airport: { iata: "MLA", name: "Luqa" }, scheduledTime: t, quality: ["Basic", "Live"] }, number: "EK 110", status: "Expected", airline: { name: "Emirates" } },
    ] }, 0);
    expect(x.arrivals).toHaveLength(1);
    expect(x.arrivals[0].no).toBe("EK 110"); expect(x.arrivals[0].also).toEqual(["EK 2900"]);
    expect(x.arrivals[0].state).toBe("scheduled"); // no revised time, so not "on time"
  });
  it("leaves out private flights and ones with no destination", () => {
    const t = { utc: "2026-12-04 09:27Z", local: "2026-12-04 11:27+02:00" };
    const x = normalise("PFO", { arrivals: [
      { movement: { airport: { iata: "PFO", name: "Paphos" }, scheduledTime: t, quality: ["Live"] }, number: "OKSEV", status: "EnRoute", airline: { name: "OKSEV" } },
      { movement: { airport: { name: "Unknown" }, scheduledTime: t, quality: ["Live"] }, number: "JSF 182", status: "Departed", airline: { name: "JSF" } },
    ] }, 0);
    expect(x.arrivals).toHaveLength(0);
  });
  it("finds by flight number, codeshare, city or airline", () => {
    expect(findFlights(b.departures, "a3903")[0].no).toBe("A3 903");
    expect(findFlights(b.departures, "CY4903")[0].no).toBe("A3 903");
    expect(findFlights(b.departures, "london")[0].no).toBe("U2 8698");
    expect(findFlights(b.arrivals, "jet2")).toHaveLength(1);
  });
});
