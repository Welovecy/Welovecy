import { describe, it, expect } from "vitest";
import fs from "fs";
import zlib from "zlib";
import { planJourney, headText } from "../src/lib/journey";
import { leaveTimes } from "../src/lib/leaveBy";
import { km } from "../src/lib/geo";
import type { StopTimes } from "../src/lib/busTimes";
import type { LL } from "../src/lib/types";

const doc = JSON.parse(zlib.gunzipSync(fs.readFileSync("data/bus_times.json.gz")).toString());
const bus = JSON.parse(fs.readFileSync("data/bus.json", "utf8"));
const st = (id: string): StopTimes => ({ d0: doc.d0, svc: doc.svc, r: doc.stops[id] ?? [], ...(doc.ends?.[id] ? { e: doc.ends[id] } : {}) });
const stop = (id: string, from: LL) => { const s = bus.stops.find((x: { i: string }) => x.i === id); return { id, n: s.n, ll: s.ll as LL, d: km(from, s.ll) }; };
const day = (() => { const d = new Date(doc.d0 + "T12:00:00Z"); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); })();

describe("journey to another town", () => {
  const cafe: LL = [35.0452, 33.9777]; // top of 1st April Avenue, Paralimni: over 800 m from the square
  const ids = ["bus-4-7276", "bus-4-7280", "bus-4-5683", "bus-4-8010"];
  const data = Object.fromEntries(ids.map((i) => [i, st(i)]));
  const near = ["bus-4-7276", "bus-4-7280"].map((i) => stop(i, cafe));
  const hubs = ["bus-4-5683", "bus-4-8010"].map((i) => ({ ...stop(i, cafe), rides: { "43|Archiep. Makariou C´ Ave. - Filiou Tsigaridi": 69 } }));

  it("takes the local bus to the square and changes for Larnaca", () => {
    const j = planJourney("Larnaca", near, hubs, data, day, 10 * 60 + 30)!;
    expect(j.second.route).toBe("43");
    expect(j.second.at).toBe(11 * 60 + 3);
    expect(j.hub.id).toBe("bus-4-5683");
    expect(j.first).toBeTruthy();
    expect(j.first!.arr + 8).toBeLessThanOrEqual(j.second.at);
    expect(j.by).toBeLessThanOrEqual(j.first!.at - j.walk);
    expect(j.ride).toBe(69);
    expect(j.after).toBeGreaterThan(j.second.at);
  });
  it("never offers a town with no intercity bus from the stops around", () => {
    expect(planJourney("Paphos", near, [hubs[1]], data, day, 10 * 60 + 30)).toBeNull();
  });
  it("names the town for an intercity bus and leaves other buses alone", () => {
    expect(headText("Archiep. Makariou C´ Ave. - Filiou Tsigaridi", "Intercity")).toBe("Larnaca");
    expect(headText("Konnos Beach", "OSEA")).toBe("Konnos Beach");
  });
  it("leaving by bus keeps a row for the bus out of town and lists a bus once", () => {
    const sq: LL = [35.03981, 33.98258];
    const all = ["bus-4-5683", "bus-4-8010", "bus-4-7276"];
    const l = leaveTimes(all.map((i) => stop(i, sq)), Object.fromEntries(all.map((i) => [i, st(i)])), day, 10 * 60 + 40, 3);
    expect(l.some((d) => d.town)).toBe(true);
    expect(new Set(l.map((d) => `${d.route}|${d.to}|${Math.round(d.at / 10)}`)).size).toBe(l.length);
  });
});

describe("journey: close to the intercity stop", () => {
  it("says walk when the square is within 800 m", () => {
    const cafe: LL = [35.04234, 33.97773];
    const ids = ["bus-4-7276", "bus-4-5683"];
    const j = planJourney("Larnaca", [stop("bus-4-7276", cafe)], [{ ...stop("bus-4-5683", cafe), rides: {} }], Object.fromEntries(ids.map((i) => [i, st(i)])), day, 10 * 60 + 30)!;
    expect(j.first).toBeUndefined();
    expect(j.second.at).toBe(11 * 60 + 3);
  });
});

describe("ride time is the same bus, not the next one to arrive", () => {
  it("the 711 from 1st April Avenue takes over two hours to central Larnaca", async () => {
    const { directBuses } = await import("../src/lib/direct");
    const cafe: LL = [35.04432, 33.97758];
    const ids = ["bus-4-7280", "bus-10-6102"];
    const data = Object.fromEntries(ids.map((i) => [i, st(i)]));
    const d = directBuses([stop("bus-4-7280", cafe)], [stop("bus-10-6102", [34.915, 33.63])], data, day, 10 * 60 + 20, 3).find((x) => x.route === "711")!;
    expect(d.at).toBe(10 * 60 + 32);
    expect(d.ride).toBeGreaterThan(115); // it goes round by Protaras and Ayia Napa
  });
});
