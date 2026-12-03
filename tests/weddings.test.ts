import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import wed from "../data/wedding_venues.json";
import biz from "../data/businesses.json";

describe("wedding venues", () => {
  const towns = new Set(wed.towns.map((t) => t.id));
  const ids = new Set((biz as { i: string }[]).map((b) => b.i));
  it("every venue has an official source and a known town", () => {
    for (const v of wed.venues) {
      expect(v.src, v.n).toMatch(/^https:\/\//);
      expect(towns.has(v.town), v.n).toBe(true);
    }
  });
  it("linked hotels exist in our register", () => {
    for (const v of wed.venues as { n: string; biz?: string }[]) if (v.biz) expect(ids.has(v.biz), v.n).toBe(true);
  });
  it("every town has a wedding office contact", () => {
    for (const t of wed.towns) { expect(t.tel).toMatch(/^\+357/); expect(t.email).toContain("@"); }
  });
  it("names contain no em dashes", () => {
    for (const v of wed.venues) expect(v.n).not.toContain("—");
  });
});

describe("Aphrodite weddings tool", () => {
  it("finds the town from a beach name and gives the office", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("weddings", { town: "Protaras" }, {})) as { town: string; wedding_office: { email: string }; ceremony_spots: string[] };
    expect(r.town).toBe("Paralimni & Protaras");
    expect(r.wedding_office.email).toBe("marriage@paralimni.org.cy");
    expect(r.ceremony_spots.join(" ")).toMatch(/Ayia Triada/);
  });
  it("without a town gives the rules and the towns", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("weddings", {}, {})) as { rules: string[]; towns: string[] };
    expect(r.rules.join(" ")).toMatch(/15 clear days/);
    expect(r.towns.length).toBe(9);
  });
  it("reception venues near Latchi include Anassa", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("weddings", { town: "Latchi" }, {})) as { reception_venues_nearby?: { n: string }[] };
    expect(r.reception_venues_nearby?.map((x) => x.n)).toContain("Anassa");
  });
});

describe("wedding planners", () => {
  it("each planner has a website and no prices", () => {
    const p = (wed as unknown as { planners: { web: string; what: string }[] }).planners;
    expect(p.length).toBeGreaterThanOrEqual(6);
    for (const x of p) { expect(x.web).toMatch(/^https:\/\//); expect(x.what).not.toMatch(/€|£/); }
  });
});
