import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { demoStops } from "../src/lib/demoStops";

describe("the hotel demo, kept for reuse", () => {
  it("still builds its stops from real hotels", () => {
    const s = demoStops();
    expect(s.length).toBeGreaterThanOrEqual(4);
    for (const x of s.slice(0, -1)) { expect(x.href).toMatch(/^\/listing\/.+\/around$/); expect(x.rows.length).toBeGreaterThan(2); }
    expect(s[s.length - 1].name).toBe("We Love Cyprus");
  });
});
