import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

type Near = { results?: { n: string; NOTICE?: string; distance?: string }[] };
const HERE: [number, number] = [34.915, 33.638]; // the north end of Finikoudes beach

describe("Aphrodite: what's near", { timeout: 20000 }, () => {
  it("says a closure before recommending a place", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("whats_near", { place: "where I am", kind: "sight", limit: 8 }, { here: { n: "where you are", ll: HERE, href: "/around" } })) as Near;
    const museum = r.results?.find((x) => x.n === "Larnaka Medieval Museum");
    expect(museum, "the museum is among the nearest sights").toBeTruthy();
    expect(museum!.NOTICE).toMatch(/Closed for renovation/);
  });
  it("finds the nearest place for a kind of food", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("whats_near", { place: "where I am", kind: "eat", cuisine: "seafood", limit: 3 }, { here: { n: "where you are", ll: HERE, href: "/around" } })) as Near;
    expect(r.results?.[0]?.n).toMatch(/Ocean Basket/i);
  });
});
