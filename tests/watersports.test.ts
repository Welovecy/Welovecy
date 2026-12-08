import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import ws from "../data/watersports.json";
import { getPoi } from "@/lib/data";

type C = { i: string; area: string; n: string; ph?: string; web?: string; beach?: string; listing?: string; srcs: { u: string }[] };
const all = [...(ws.items as C[]), ...(ws.kite as C[])];

describe("water sports centres", () => {
  it("every centre has an official source and a way to reach it, and no prices", () => {
    for (const c of all) {
      expect(c.srcs.some((s) => /cywatersports\.com|visitcyprus\.com|larnakaregion\.com/.test(s.u)), c.n).toBe(true);
      expect(!!(c.ph || c.web || c.listing), c.n).toBe(true);
      if (c.ph) expect(c.ph, c.n).toMatch(/^\d{8}$/);
      expect(JSON.stringify(c), c.n).not.toMatch(/€|—/);
    }
  });
  it("beach and listing links point at records that exist", () => {
    for (const c of all) for (const id of [c.beach, c.listing]) if (id) expect(getPoi(id), `${c.n} -> ${id}`).toBeTruthy();
  });
  it("Ayia Napa centres carry no website and no boats (boat trips there are the partner's)", () => {
    for (const c of all.filter((x) => x.area === "ayianapa")) {
      expect(c.web, c.n).toBeUndefined();
      expect(JSON.stringify(c), c.n).not.toMatch(/speed ?boat|self-drive|boat (hire|trip|rental)|yacht|cruise|charter/i);
    }
  });
  it("never links the old Larnaca address that now belongs to someone else", () => {
    expect(JSON.stringify(ws)).not.toContain("larnacawatersports.com");
  });
});
