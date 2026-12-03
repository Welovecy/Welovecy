import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import acts from "../data/activities.json";
import biz from "../data/businesses.json";

type A = { i: string; th: string; n: string; desc: string; srcs: { u: string }[]; ll: number[]; biz?: string; offers: { n: string; line: string }[]; hrs?: string; hrsNote?: string };
const items = (acts as { items: A[] }).items;

describe("adventure, riding and spa records", () => {
  const ids = new Set((biz as { i: string }[]).map((b) => b.i));
  it("every record has a source, a pin on the island and a theme", () => {
    for (const r of items) {
      expect(r.srcs[0].u, r.n).toMatch(/^https:\/\//);
      expect(["adventure", "riding", "wellness", "family", "stars", "boats"]).toContain(r.th);
      expect(r.ll[0]).toBeGreaterThan(34.5); expect(r.ll[0]).toBeLessThan(35.2);
    }
  });
  it("never shows prices or em dashes", () => {
    const s = JSON.stringify(items);
    expect(s).not.toMatch(/€|EUR|euro|—/i);
  });
  it("hotel links exist in our register", () => {
    for (const r of items) if (r.biz) expect(ids.has(r.biz), r.n).toBe(true);
  });
  it("every record says either its hours or how to book", () => {
    for (const r of items) expect(r.hrs || r.hrsNote, r.n).toBeTruthy();
  });
});

describe("listing facts", () => {
  it("golf shows a booking line, not unconfirmed hours", async () => {
    const { getPoi } = await import("../src/lib/data");
    const { poiFacts } = await import("../src/lib/listing");
    const f = poiFacts(getPoi("golf-elea")!);
    expect(f.find(([l]) => l === "Booking")?.[2]).toBe(false);
    expect(f.find(([l]) => l === "Opening hours")).toBeUndefined();
  });
});

describe("Aphrodite finds the new themes", () => {
  it("riding near Paphos", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("find_places", { query: "horse riding", area: "paphos" }, {})) as { results?: { n: string }[] } | { n: string }[];
    const names = JSON.stringify(r);
    expect(names).toMatch(/George's Ranch|Eagle Mountain/);
  });
  it("spa day pass", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    expect(JSON.stringify(await runTool("find_places", { query: "day pass", area: "limassol" }, {}))).toMatch(/Parklane/);
  });
  it("spanish food does not match spas", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    expect(JSON.stringify(await runTool("find_places", { query: "spanish" }, {}))).not.toMatch(/Hamam Omerye/);
  });
});

describe("release 4: indoor fun and stargazing", () => {
  it("patches add facts to the planetarium without losing its sources", async () => {
    const { getPoi } = await import("../src/lib/data");
    const p = getPoi("att-cyprus-planetarium")!;
    expect(p.th).toBe("stars");
    expect(p.offers?.length).toBeGreaterThan(3);
    expect(p.srcs!.length).toBeGreaterThan(1);
  });
  it("indoor fun includes existing play centres and new bowling", async () => {
    const { INDOOR_FUN_LIST } = await import("../src/lib/data");
    const ids = INDOOR_FUN_LIST.map((r) => r.i);
    expect(ids).toContain("att-bubble-park");
    expect(ids).toContain("ac-cosmic-world");
    expect(ids).not.toContain("att-cyprus-planetarium");
  });
  it("Aphrodite finds stargazing", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    expect(JSON.stringify(await runTool("find_places", { query: "stargazing" }, {}))).toMatch(/Troodos Observatory/);
  });
});

describe("boat trips", () => {
  it("no listed boat sails from Ayia Napa, and no prices", async () => {
    const boats = (await import("../data/boats.json")).default as { items: { n: string; tw: string; harbour: string; offers: { n: string }[] }[] };
    const s = JSON.stringify(boats.items);
    // Only a coach pickup point may name Ayia Napa; nothing sails from there.
    const sails = JSON.stringify(boats.items.map((b) => ({ ...b, offers: b.offers.filter((o) => o.n !== "Meeting point") })));
    expect(sails).not.toMatch(/ayia napa|agia napa/i);
    expect(boats.items.every((b) => b.harbour !== "Ayia Napa")).toBe(true);
    expect(s).not.toMatch(/€|euro/i);
  });
  it("Ayia Napa gets the partner only", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("boat_trips", { where: "Ayia Napa" }, {})) as { partner: { name: string } | null; operators: unknown[] };
    expect(r.partner?.name).toBe("CY Cruises");
    expect(r.operators.length).toBe(0);
  });
  it("Paphos gets Paphos and Latchi boats, no partner", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("boat_trips", { where: "Paphos" }, {})) as { partner: unknown; operators: { n: string }[] };
    expect(r.partner).toBeNull();
    expect(r.operators.map((x) => x.n)).toContain("Wave Dancer");
  });
  it("Protaras gets Lady Popi and the partner", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("boat_trips", { where: "Protaras" }, {})) as { partner: { name: string } | null; operators: { n: string }[] };
    expect(r.operators.map((x) => x.n).join(" ")).toMatch(/Lady Popi/);
    expect(r.partner?.name).toBe("CY Cruises");
  });
});
