import { describe, expect, it } from "vitest";
import fs from "fs";
import zlib from "zlib";
import { directBuses, lastBack, stopsNear } from "@/lib/direct";
import type { StopTimes } from "@/lib/busTimes";
import type { StopEntry } from "@/lib/here";
import bus from "@data/bus.json";

const d = JSON.parse(zlib.gunzipSync(fs.readFileSync("data/bus_times.json.gz")).toString()) as { d0: string; svc: Record<string, string>; stops: Record<string, StopTimes["r"]>; ends: Record<string, string[]> };
const file = (id: string): StopTimes => ({ d0: d.d0, svc: d.svc, r: d.stops[id] ?? [], e: d.ends[id] });
const stops: StopEntry[] = (bus as unknown as { stops: { i: string; n: string; ll: [number, number] }[] }).stops.map((s) => [s.i, s.ll[0], s.ll[1], s.n, d.stops[s.i]?.length ? "Towards" : ""]);
const plan = (from: [number, number], to: [number, number], mins = 9 * 60) => {
  const a = stopsNear(from, stops, 1, 5, true), b = stopsNear(to, stops, 0.8, 6, false);
  const data = Object.fromEntries([...a, ...b].map((s) => [s.id, file(s.id)]));
  const day = new Date(Date.parse(d.d0) + 2 * 864e5).toISOString().slice(0, 10);
  return directBuses(a, b, data, day, mins, 3);
};

describe("direct buses", () => {
  it("Lidl Paralimni to Konnos Bay has a direct bus, in the right direction", () => {
    const list = plan([35.04944, 33.97697], [34.984, 34.07002]);
    expect(list.length).toBeGreaterThan(0);
    for (const x of list) expect(x.at).toBeGreaterThanOrEqual(9 * 60);
    console.log(list.map((x) => `${x.route} ${x.to} ${x.from.n} -> ${x.off.n} ride ${x.ride}`).join("\n"));
  });
  it("the journey back runs the other way", () => {
    const there = plan([35.04944, 33.97697], [34.984, 34.07002]).map((x) => x.route + x.to);
    const back = plan([34.984, 34.07002], [35.04944, 33.97697]).map((x) => x.route + x.to);
    for (const k of back) expect(there).not.toContain(k);
  });
});

describe("the way back", () => {
  // Paphos harbour to Petra tou Romiou (Aphrodite's Rock): the journeys audit found a 22:35 bus out offered at 21:55
  // when the last bus back had already gone at 19:30
  const harbour: [number, number] = [34.7539, 32.4061], rock: [number, number] = [34.6641, 32.6271];
  const day = new Date(Date.parse(d.d0) + 2 * 864e5).toISOString().slice(0, 10);
  const back = () => {
    const out = stopsNear(rock, stops, 0.8, 6, true), home = stopsNear(harbour, stops, 1, 6, false);
    return lastBack(out, home, Object.fromEntries([...out, ...home].map((s) => [s.id, file(s.id)])), day);
  };
  it("finds the last direct bus back from the Rock to Paphos", () => {
    const b = back();
    expect(b.last).not.toBeNull();
    expect(b.last!.at).toBeLessThan(24 * 60);
    console.log(`last back ${Math.floor(b.last!.at / 60)}:${String(b.last!.at % 60).padStart(2, "0")} ${b.last!.route}; first tomorrow ${b.first?.at}`);
  });
  it("a trip out late in the evening arrives after the last bus back", () => {
    const b = back();
    const late = plan(harbour, rock, 21 * 60 + 55).filter((x) => x.at < 1440);
    for (const x of late) expect(x.at + (x.ride ?? 0)).toBeGreaterThan(b.last!.at - 15);
  });
});

