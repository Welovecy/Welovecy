import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import S from "../data/sea.json";
import L from "../data/local.json";
import B from "../data/businesses.json";
import X from "../data/extra_businesses.json";
import { existsSync } from "node:fs";
import { seaLine } from "../src/lib/sea";
import { getPlace, morePhotos, photoFor } from "../src/lib/data";

describe("by the sea", () => {
  const stays = new Map([...(B as { i: string; g: string; ll?: number[]; pr?: string }[]), ...(X as unknown as { i: string; g: string; ll?: number[]; pr?: string }[])].map((b) => [b.i, b]));
  it("is only for places to stay with an exact pin, within 150 m, and worded as an estimate that promises no beach", () => {
    const m = (S as unknown as { m: Record<string, number> }).m;
    expect(Object.keys(m).length).toBeGreaterThan(80);
    for (const [id, v] of Object.entries(m)) { const b = stays.get(id)!; expect(["hotel", "apart"], id).toContain(b.g); expect(b.ll, id).toBeTruthy(); expect(b.pr, id).toBeFalsy(); expect(v).toBeGreaterThanOrEqual(20); expect(v).toBeLessThanOrEqual(150); }
    expect(seaLine(70)).toMatch(/estimate/); expect(seaLine(70)).not.toMatch(/beach|swim|walk/i);
  });
});
describe("17 December batch", () => {
  const list = (L as unknown as { list: { slug: string; n: string; about: string }[] }).list;
  it("lists MAS CARS for its Limassol car hire only, and not the declined business", () => {
    const mas = list.find((x) => x.slug === "mas-cars")!;
    expect(mas.about).not.toMatch(/airport|larnaca|paphos|deposit|fee/i);
    expect(list.some((x) => /brand2game/i.test(x.n))).toBe(false);
  });
  it("gives the Pyrgos winery its own photos, a booking line and no hours, prices or claim of being open", () => {
    const p = getPlace("pyrgos-boutique-winery")!;
    expect(photoFor("place-pyrgos-boutique-winery")?.u).toContain("arch.jpg");
    for (const ph of [photoFor("place-pyrgos-boutique-winery")!, ...morePhotos("place-pyrgos-boutique-winery")]) expect(existsSync(`public${ph.u}`), ph.u).toBe(true);
    const all = JSON.stringify([p.intro, p.why, p.features, p.practical, p.offers, p.before]);
    expect(all).toMatch(/advance booking only/); expect(all).not.toMatch(/€|open (now|daily)|Opening hours/i);
  });
});
