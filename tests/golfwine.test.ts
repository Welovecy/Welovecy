import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import golf from "../data/golf.json";
import { runTool } from "@/lib/ask/tools";
import { WINE_ROUTES, getPlace } from "@/lib/data";

describe("golf and wine", () => {
  it("every golf record has a source, a pin and no prices", () => {
    for (const r of golf.items) {
      expect(r.srcs.length, r.n).toBeGreaterThan(0);
      expect(r.ll.length).toBe(2);
      expect(JSON.stringify(r), r.n).not.toMatch(/€|—/);
    }
  });
  it("every winery on a route has a page", () => {
    for (const r of WINE_ROUTES) for (const s of [...r.wineries, ...(r.places ?? [])]) expect(getPlace(s), s).toBeTruthy();
  });
  it("winery offers carry no prices", () => {
    for (const r of WINE_ROUTES) for (const s of r.wineries) expect(JSON.stringify(getPlace(s)?.offers ?? []), s).not.toMatch(/€/);
  });
  it("Aphrodite finds golf and wineries", async () => {
    const g = (await runTool("find_places", { query: "golf" }, {})) as { results: { n: string }[] };
    expect(g.results.map((x) => x.n).join(" ")).toMatch(/Minthis|Eléa|Aphrodite Hills/);
    const w = (await runTool("find_places", { query: "winery", area: "limassol" }, {})) as { results: { n: string; facts: string }[] };
    expect(w.results.some((x) => /Zambartas|Vlassides/.test(x.n))).toBe(true);
  });
});
