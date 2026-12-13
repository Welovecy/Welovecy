import { describe, expect, it } from "vitest";
import { areaOf, farText, inCyprus, nearestEat, type EatPlace } from "../src/lib/eatNear";

const list: EatPlace[] = [
  [34.9880, 33.9990, "Close Taverna", "Taverna", "a", "ayianapa", "eat", "Cypriot and meze"],
  [34.9900, 34.0100, "Corner Café", "Café", "b", "ayianapa", "cafe"],
  [34.7750, 32.4300, "Far Bar", "Bar", "c", "paphos", "out", "", 1],
];

describe("eat and drink near me", () => {
  it("puts the nearest first and says walk or drive, never open", () => {
    const rows = nearestEat([34.9875, 33.9995], list);
    expect(rows.map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(rows[0].far).toMatch(/min walk$/);
    expect(rows[2].far).toMatch(/min drive$/);
    expect(JSON.stringify(rows)).not.toMatch(/open/i);
    expect(rows[0].what).toBe("Taverna · Cypriot and meze");
    expect(rows[2].winter).toBe(true);
  });
  it("filters by kind and names the area most of them are in", () => {
    expect(nearestEat([34.9875, 33.9995], list, "cafe").map((r) => r.id)).toEqual(["b"]);
    expect(areaOf(nearestEat([34.9875, 33.9995], list))).toBe("ayianapa");
  });
  it("never shows less than a minute, and knows when a phone is abroad", () => {
    expect(farText(0.01)).toBe("1 min walk");
    expect(inCyprus([34.9, 33.6])).toBe(true);
    expect(inCyprus([51.5, -0.1])).toBe(false);
  });
});
