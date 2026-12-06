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

describe("Aphrodite: getting to another town", () => {
  it("gives the journey from Paralimni to Larnaca with the intercity bus", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("buses", { place: "where I am", to: "Larnaca", when: "monday 10:30" }, { here: { n: "where you are", ll: [35.0452, 33.9777], href: "/around" } })) as { journey?: { leave_by: string; bus_no_change?: { route: string; leaves: string }; other_way?: { first_bus?: { route: string }; intercity_bus?: { route: string; leaves: string } } } };
    // a local bus runs all the way from this stop, so that leads; the intercity bus with one change is the other way
    // the 714 is the quick one; the 711 at 10:32 goes round by Protaras and Ayia Napa and gets in later
    expect(r.journey?.bus_no_change?.route).toBe("714");
    expect(r.journey?.bus_no_change?.leaves).toBe("11:03");
    expect(r.journey?.other_way?.intercity_bus?.route).toBe("43");
    expect(r.journey?.other_way?.intercity_bus?.leaves).toBe("11:03");
    expect(r.journey?.other_way?.first_bus).toBeTruthy();
  }, 20000);
});
