import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { POIS, BUSINESSES } from "../src/lib/data";
import { bizSummary, bizTitle, firstPhone, quietBiz, hoursLine, hoursSpec, marketName, poiSummary, poiTitle } from "../src/lib/seo";

const lidl = POIS.find((r) => r.i === "sup-00791")!;

describe("search titles answer the name search", () => {
  it("names a supermarket the way people search for it, and leads with hours when we hold them", () => {
    expect(marketName(lidl)).toBe("Lidl Lakatamia");
    expect(poiTitle(lidl)).toBe("Lidl Lakatamia: opening hours, address and directions");
    expect(poiSummary(lidl)).toContain("Open Mon to Sat 07:00 to 21:00, Sun 08:00 to 21:00");
    expect(poiSummary(lidl)).toContain("checked 18 November 2026");
  });
  it("never promises hours it cannot read, and keeps two shops in one town apart", () => {
    expect(hoursLine("Tel. 25222575")).toBe("");
    expect(hoursLine(undefined)).toBe("");
    expect(hoursSpec("Open May to October")).toBeUndefined();
    const markets = POIS.filter((r) => r.k === "market");
    for (const r of markets) if (!hoursLine(r.hrs)) expect(poiTitle(r)).not.toMatch(/opening hours/);
    const titles = markets.map(poiTitle);
    const dup = titles.filter((t, i) => titles.indexOf(t) !== i);
    expect(dup.length).toBeLessThanOrEqual(3);
    for (const t of titles) expect(t).not.toMatch(/—|undefined|null|, ,/);
  });
  it("gives structured hours only from the strict reading", () => {
    const spec = hoursSpec(lidl.hrs) as { dayOfWeek: string[]; opens: string; closes: string }[];
    expect(spec[0]).toMatchObject({ opens: "07:00", closes: "21:00" });
    expect(spec[0].dayOfWeek).toContain("Saturday");
    expect(spec[1].dayOfWeek).toEqual(["Sunday"]);
  });
  it("puts a restaurant\'s phone in its description, never a hotel\'s", () => {
    const mc = BUSINESSES.find((b) => b.i === "cy-02749")!;
    expect(bizSummary(mc)).toContain("Phone +357 22670860.");
    const two = BUSINESSES.find((b) => b.i === "cy-02076")!; // register field: two numbers and a first name
    expect(bizSummary(two)).toContain("Phone 22522989.");
    expect(bizSummary(two)).not.toMatch(/George|99671700/);
    for (const x of BUSINESSES) expect(bizSummary(x)).not.toMatch(/Phone [^.]*[A-Za-zΑ-ω]/);
    const hotel = BUSINESSES.find((b) => b.i === "cy-00011")!;
    expect(bizSummary(hotel)).not.toContain("Phone");
  });
  it("says in a restaurant's title only what its page holds, and indexes it only then", () => {
    const stay = (b: (typeof BUSINESSES)[number]) => b.g === "hotel" || b.g === "apart";
    expect(bizTitle(BUSINESSES.find((b) => b.i === "cy-02076")!)).toBe("Bonanza Bar & Grill, Dali: phone, address and directions");
    for (const b of BUSINESSES) {
      const t = bizTitle(b), exact = !!b.ll && !b.pr;
      expect(t).toContain(b.n);
      if (stay(b)) { expect(t).not.toMatch(/phone|directions/); expect(quietBiz(b)).toBe(false); continue; }
      if (!firstPhone(b)) expect(t).not.toMatch(/phone/);
      if (!exact) expect(t).not.toMatch(/directions/);
      if (/: (phone|address)/.test(t)) expect(t.length).toBeLessThanOrEqual(60);
      if (!b.hrs) expect(quietBiz(b)).toBe(!(firstPhone(b) && exact));
    }
  });
});
