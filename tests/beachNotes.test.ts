import { describe, expect, it } from "vitest";
import pois from "../data/pois.json";
import { beachDescription, kidsAnswer, waterLine } from "@/lib/beachNotes";
import type { Poi } from "@/lib/types";

const beaches = (pois as unknown as Poi[]).filter((r) => r.k === "beach");
const ALL_FAC = ["Lifeguards", "Sunbeds and umbrellas", "Toilets", "Changing rooms", "Showers", "Food and drinks", "Water sports", "Parking", "Playground", "Wheelchair accessible"];

describe("beach notes", () => {
  it("describes every beach in two sentences without em dashes", () => {
    for (const r of beaches) {
      const d = beachDescription(r, "Cyprus");
      expect(d.split(/(?<=\.) /).length).toBe(2);
      expect(d).not.toMatch(/—/);
    }
  });
  it("only names facilities the register lists", () => {
    for (const r of beaches) {
      const d = beachDescription(r).toLowerCase();
      for (const f of ALL_FAC) if (!(r.fac ?? []).includes(f) && f !== "Lifeguards") expect(d.includes(`, ${f.toLowerCase()}`) || d.includes(`lists ${f.toLowerCase()}`)).toBe(false);
      if (!(r.fac ?? []).includes("Lifeguards")) expect(d).not.toMatch(/lifeguards in season/);
    }
  });
  it("calls a beach good for kids only with lifeguards and sand", () => {
    for (const r of beaches) {
      const k = kidsAnswer(r);
      if (k.verdict === "good") { expect(r.fac).toContain("Lifeguards"); expect(r.sf ?? "").toMatch(/sand/i); }
      expect(k.basis.length).toBeGreaterThan(0);
    }
  });
  it("never states a water quality class we don't hold", () => {
    for (const r of beaches) expect(JSON.stringify(waterLine(r))).not.toMatch(/excellent|good quality|poor/i);
  });
});
