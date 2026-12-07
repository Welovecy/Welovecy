import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { searchFacts } from "../src/lib/knowledge";
import { runTool } from "../src/lib/ask/tools";
import { getPoi } from "../src/lib/data";

// Gaps from the weekly question loop (7 Dec 2026): questions Aphrodite couldn't answer.
describe("weekly question gaps", { timeout: 20000 }, () => {
  it("knows walks near Protaras and Pernera", () => {
    expect(searchFacts("best walks pernera").map((f) => f.id)).toContain("walks-protaras");
    expect(searchFacts("hiking near protaras").map((f) => f.id)).toContain("walks-protaras");
  });

  it("has facts for the Ayia Napa Sculpture Park", () => {
    const p = getPoi("p37")!;
    expect(p.desc).toMatch(/50 artists/);
    expect(p.hrs).toBeTruthy();
    expect(p.srcs?.some((s) => s.u.includes("visitcyprus.com"))).toBe(true);
  });

  it("Pernera on its own means the Protaras beach", async () => {
    const out = JSON.stringify(await runTool("whats_near", { place: "Pernera", kind: "beach" }, {}));
    expect(out).toMatch(/Polyxenia/);
  });
});
