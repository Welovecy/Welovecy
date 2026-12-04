import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { PARTNERS, partnerFor } from "@/lib/partners";
import { runTool } from "@/lib/ask/tools";
import { BUSINESSES, isStay } from "@/lib/data";
import raw from "../data/partners.json";

type R = { partner: { name: string; page: string; label: string } | null; ask?: string; already_mentioned?: string };
const ask = (service: string, staying: string, ctx = {}) => runTool("transfer_partner", { service, staying }, { base: null, ...ctx }) as Promise<R>;

describe("partner rules", () => {
  it("East coast airport transfers go to Go Airport Transfers", async () => {
    for (const s of ["Protaras", "a hotel in Ayia Napa", "Pernera", "Kapparis", "Agia Thekla", "Paralimni"]) expect((await ask("airport_transfer", s)).partner?.name, s).toBe("Go Airport Transfers");
  });
  it("Coral Bay and Peyia transfers and local taxis go to Coral Bay Taxis", async () => {
    expect((await ask("airport_transfer", "a villa in Peyia")).partner?.name).toBe("Coral Bay Taxis");
    expect((await ask("airport_transfer", "Coral Bay")).partner?.name).toBe("Coral Bay Taxis");
    expect((await ask("local_taxi", "our villa in Coral Bay")).partner?.name).toBe("Coral Bay Taxis");
  });
  it("never for local taxis on the east coast, other areas, or just because of an airport", async () => {
    expect((await ask("local_taxi", "Ayia Napa")).partner).toBeNull();
    for (const s of ["Limassol", "Larnaca", "Paphos town", "Nicosia", "Kissonerga", "Polis", "Larnaca airport", "Paphos airport"]) expect((await ask("airport_transfer", s)).partner, s).toBeNull();
  });
  it("asks where they're staying when it doesn't know", async () => {
    const r = await ask("airport_transfer", "");
    expect(r.partner).toBeNull();
    expect(r.ask).toMatch(/where they are staying/);
  });
  it("uses the hotel the visitor set on the site", async () => {
    const h = BUSINESSES.find((b) => isStay(b) && b.d === "protaras" && b.ll)!;
    const r = await ask("airport_transfer", "my hotel", { base: { n: h.n, ll: h.ll!, href: `/listing/${h.i}` } });
    expect(r.partner?.name).toBe("Go Airport Transfers");
    const peyia = BUSINESSES.find((b) => isStay(b) && b.tw === "Peyia" && b.ll)!;
    expect((await ask("airport_transfer", peyia.n)).partner?.name).toBe("Coral Bay Taxis");
  });
  it("recommends once per conversation", async () => {
    const r = await ask("airport_transfer", "Protaras", { earlier: "Go Airport Transfers is our East Coast transfer partner." });
    expect(r.partner).toBeNull();
    expect(r.already_mentioned).toBe("Go Airport Transfers");
  });
  it("is labelled and links to the partner page", async () => {
    const r = await ask("airport_transfer", "Protaras");
    expect(r.partner?.label).toBe("Advertising partner");
    expect(r.partner?.page).toBe("https://welovecy.com/partners/go-airport-transfers");
  });
  it("a paused partner is never recommended", () => {
    const p = PARTNERS[0]; const was = p.status;
    p.status = "paused";
    expect(partnerFor("airport_transfer", { text: "Protaras" })).toBeUndefined();
    p.status = was;
  });
  it("the public partner file holds no commercial terms", () => {
    expect(JSON.stringify(raw.partners)).not.toMatch(/€|eur\b|fee|price|renew|contract|invoice|2,?000/i);
  });
});

describe("links in Aphrodite's answers", () => {
  it("keeps real pages, fixes an area written as a place, and unlinks the rest", async () => {
    const { fixLinks } = await import("@/lib/ask/tools");
    expect(fixLinks("[WaterWorld](https://welovecy.com/places/waterworld)")).toBe("[WaterWorld](https://welovecy.com/places/waterworld)");
    expect(fixLinks("[Ayia Napa](https://welovecy.com/places/ayianapa)")).toBe("[Ayia Napa](https://welovecy.com/destinations/ayianapa)");
    expect(fixLinks("see [this](https://welovecy.com/made-up-page) now")).toBe("see this now");
    expect(fixLinks("[Go](https://welovecy.com/partners/go-airport-transfers)")).toContain("/partners/go-airport-transfers");
    expect(fixLinks("[Kapnos](https://booking.kapnosairportshuttle.com/x)")).toBe("[Kapnos](https://booking.kapnosairportshuttle.com/x)");
    expect(fixLinks("[duty](https://welovecy.com/pharmacies-on-duty/larnaca)")).toContain("/pharmacies-on-duty/larnaca");
  });
});

describe("airport answers and the sitemap", () => {
  it("the airport guide search hands Aphrodite the Intercity bus and 2026 taxi estimates", async () => {
    const r = (await runTool("guides", { query: "Larnaca airport Protaras" }, { base: null })) as { results: { title: string; text?: string }[] };
    expect(r.results[0].title).toMatch(/Larnaca Airport to Ayia Napa/);
    expect(r.results[0].text).toMatch(/Intercity/);
    expect(r.results[0].text).toMatch(/€65–75/);
    expect(r.results[0].text).not.toMatch(/2021/);
  });
  it("lists attractions and venues, never partner or bus stop pages", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = sitemap().map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/listing/att-trail-artemis");
    expect(urls).toContain("/listing/att-tio-larnaca");
    expect(urls.some((u) => u.startsWith("/listing/cy-"))).toBe(true);
    expect(urls.some((u) => u.startsWith("/partners/") || u.startsWith("/buses/stop/"))).toBe(false);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.length).toBeLessThan(50000);
  });
});

describe("airport guide lookups carry the partner check", () => {
  it("names Go for Protaras, nobody for Limassol or the airport alone", async () => {
    const go = (await runTool("guides", { query: "Larnaca airport Protaras" }, { base: null })) as { partner?: { name: string } };
    expect(go.partner?.name).toBe("Go Airport Transfers");
    const none = (await runTool("guides", { query: "Larnaca airport Limassol" }, { base: null })) as { partner?: unknown };
    expect(none.partner).toBeUndefined();
    const bare = (await runTool("guides", { query: "Larnaca airport" }, { base: null })) as { partner?: unknown };
    expect(bare.partner).toBeUndefined();
    const cb = (await runTool("guides", { query: "Paphos airport Coral Bay" }, { base: null })) as { partner?: { name: string } };
    expect(cb.partner?.name).toBe("Coral Bay Taxis");
  });
  it("tells Aphrodite Coral Bay and Peyia are in the Paphos area", async () => {
    const { AREA_LINES } = await import("@/lib/ask/tools");
    expect(AREA_LINES).toMatch(/paphos = Paphos \(includes Coral Bay[^)]*Peyia/);
    expect(AREA_LINES).toMatch(/akamas = [^\n]*Polis/);
  });
});

describe("car hire partner", () => {
  it("Dukes covers Larnaca stays and Larnaca Airport collection, only for car hire", async () => {
    const { partnerFor } = await import("../src/lib/partners");
    expect(partnerFor("car_hire", { text: "hire a car at larnaca airport" })?.id).toBe("dukes-car-rental");
    expect(partnerFor("car_hire", { area: "larnaca" })?.id).toBe("dukes-car-rental");
    expect(partnerFor("car_hire", { text: "car hire in paphos" })).toBeUndefined();
    expect(partnerFor("airport_transfer", { text: "larnaca" })).toBeUndefined();
  });
});

describe("partner offers", () => {
  it("CY Cruises has its cruises, each with a source link and a photo, and no commercial terms", async () => {
    const { offersFor } = await import("@/lib/partners");
    const fs = await import("node:fs");
    const o = offersFor("cy-cruises")!;
    expect(o.items.length).toBeGreaterThanOrEqual(9);
    for (const c of o.items) {
      expect(c.u, c.name).toMatch(/^https:\/\/cycruises\.com\//);
      expect(fs.existsSync(`public/img/partners/${c.img}.webp`), c.img).toBe(true);
    }
    expect(JSON.stringify(o)).not.toMatch(/\bfee\b|renew|contract|invoice|9,?000|annual/i);
    expect(JSON.stringify(o)).not.toMatch(/—/);
  });
  it("CY Cruises is never offered for transfers, taxis or car hire", () => {
    for (const s of ["airport_transfer", "local_taxi", "car_hire"] as const) expect(partnerFor(s, { text: "Ayia Napa harbour" })?.id).not.toBe("cy-cruises");
  });
});

describe("boat trips", () => {
  type B = { partner: { name: string; page: string } | null; cruises?: { name: string; price: string }[]; how_to_mention?: string; visitor_area?: string };
  const boat = (where: string, ctx = {}) => runTool("boat_trips", { where }, { base: null, ...ctx }) as Promise<B>;
  it("offers CY Cruises' range on the east coast and when the place isn't said", async () => {
    for (const w of ["Ayia Napa", "Protaras", "a hotel in Pernera", ""]) {
      const r = await boat(w);
      expect(r.partner?.name, w).toBe("CY Cruises");
      expect(r.cruises?.some((c) => c.name === "Black Pearl Pirate Cruise")).toBe(true);
      expect(r.how_to_mention).toMatch(/advertising partner/);
      expect(r.how_to_mention).not.toMatch(/long way/);
    }
  });
  it("gives local boats, not the partner, in Paphos and Limassol", async () => {
    for (const w of ["Paphos", "Limassol"]) {
      const r = (await boat(w)) as unknown as { partner: unknown; operators: unknown[] };
      expect(r.partner, w).toBeNull();
      expect(r.operators.length, w).toBeGreaterThan(0);
    }
  });
  it("doesn't repeat the partner label later in a conversation", async () => {
    const r = await boat("Ayia Napa", { earlier: "CY Cruises is our advertising partner." });
    expect(r.how_to_mention).toMatch(/already introduced/);
  });
});

describe("Stardust show partner", () => {
  it("shows tool answers for Protaras with the partner and no prices", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("shows", { where: "Protaras" }, {})) as { partner: { name: string } | null; tickets: string[] };
    expect(r.partner?.name).toBe("Stardust Variety Show");
    expect(JSON.stringify(r)).not.toMatch(/€|£/);
  });
  it("Paphos visitors hear about the show at sea", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("shows", { where: "Paphos" }, {})) as { how_to_mention: string };
    expect(r.how_to_mention).toMatch(/Paphos show at sea/);
  });
  it("Limassol gets no partner", async () => {
    const { runTool } = await import("../src/lib/ask/tools");
    const r = (await runTool("shows", { where: "Limassol" }, {})) as { partner: unknown };
    expect(r.partner).toBeNull();
  });
});
