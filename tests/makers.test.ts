import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import mk from "../data/makers.json";
import { runTool } from "@/lib/ask/tools";
import { getPlace } from "@/lib/data";

describe("village makers", () => {
  it("every maker has an official source, a phone and a pin", () => {
    for (const r of mk.items) {
      expect(r.srcs.some((s) => /larnakaregion\.com/.test(s.u)), r.n).toBe(true);
      expect(r.ph, r.n).toMatch(/^\d{8}$/);
      expect(r.ll.length, r.n).toBe(2);
      expect(JSON.stringify(r), r.n).not.toContain("—");
    }
  });
  it("makers point at village pages that exist", () => {
    for (const r of mk.items as { n: string; place?: string }[]) if (r.place) expect(getPlace(r.place), r.n).toBeTruthy();
  });
  it("Aphrodite finds makers by craft", async () => {
    const out = (await runTool("find_places", { query: "halloumi" }, {})) as { results: { n: string; kind: string }[] };
    expect(out.results.some((x) => x.kind === "village maker")).toBe(true);
    const all = (await runTool("find_places", { query: "makers", area: "larnaca" }, {})) as { total: number };
    expect(all.total).toBeGreaterThanOrEqual(10);
  });
});
