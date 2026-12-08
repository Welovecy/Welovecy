import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { GET as indexGET } from "@/app/search-index.json/route";
import { GET as namesGET } from "@/app/place-names.json/route";
import { runTool } from "@/lib/ask/tools";
import { nameGroup, placeLine } from "@/lib/placeIndex";
import { norm } from "@/lib/text";
import type { IndexEntry } from "@/components/WhereSearch";

type Out = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const index = (await indexGET().json()) as IndexEntry[];
for (const e of index) e.q ||= norm(`${e.n} ${e.s}`); // as the search box does
const names = (await namesGET().json()) as [string, string, string, string[]][];
const find = (q: string, t?: string) => { const w = norm(q).split(" "); return index.filter((e) => (!t || e.t === t) && w.every((x) => e.q.includes(x))); };
const ctx = { base: null, here: null };

describe("search understands every spelling of a town", () => {
  it("finds the same hotels by official, popular and Greek spellings", () => {
    for (const set of [["Germasogeia", "Yermasoyia", "Γερμασόγεια"], ["Peyia", "Pegeia", "Πέγεια"], ["Oroklini", "Voroklini"], ["Limassol", "Lemesos", "Λεμεσός"], ["Ayia Napa", "Agia Napa", "Αγία Νάπα"], ["Latchi", "Latsi", "Λατσί"]]) {
      const base = find(set[0], "h").map((e) => e.h).sort();
      expect(base.length, set[0]).toBeGreaterThan(0);
      for (const other of set.slice(1)) for (const h of base) expect(find(other, "h").map((e) => e.h), `${other} should find what ${set[0]} finds`).toContain(h);
    }
  });
  it("keeps a resort its own place: Protaras hotels do not turn up under Paralimni", () => {
    const protaras = find("Protaras", "h").length, paralimni = find("Paralimni", "h");
    expect(protaras).toBeGreaterThan(50);
    expect(find("Πρωταράς", "h").length).toBe(protaras);
    expect(paralimni.length).toBeLessThan(protaras);
    for (const e of paralimni) expect(e.s + e.n + e.q).toMatch(/paralimni/i);
  });
  it("does not let the extra words bloat the index", () => {
    expect(JSON.stringify(index).length).toBeLessThan(1_050_000);
  });
});

describe("the place line", () => {
  it("places every official place and popular name, by any of its spellings", () => {
    expect(names.length).toBeGreaterThan(420);
    const by = new Map<string, [string, string, string, string[]][]>();
    for (const p of names) for (const k of p[3]) by.set(k, [...(by.get(k) ?? []), p]);
    expect(by.get(norm("Yermasoyia"))![0][0]).toBe("Germasogeia");
    expect(by.get(norm("Γερμασόγεια"))![0][2]).toBe("Amathous municipality, Limassol district");
    expect(by.get(norm("Protaras"))![0][2]).toBe("Part of Paralimni, Famagusta district");
    expect(by.get(norm("Latsi"))![0][2]).toBe("Part of Polis, Paphos district");
    expect(by.get(norm("Pernera"))![0][2]).toBe("Famagusta district"); // not confirmed, so no parent is claimed
    expect(by.get(norm("Sotira"))!.length).toBe(2); // one in Famagusta, one in Limassol: both shown
    expect(by.get(norm("Limassol"))![0][0]).toBe("Limassol");
    for (const [n, , line] of names) { expect(line).toMatch(/district$/); expect(n).not.toMatch(/^(Lemesos|Pafos|Lefkosia|Larnaka|Agia Napa)$/); expect(line).not.toMatch(/—/); }
  });
  it("never says where an unconfirmed resort belongs", () => {
    expect(placeLine(nameGroup("Kapparis")!)).toBe("Famagusta district");
    expect(placeLine(nameGroup("Coral Bay")!)).toBe("Part of Peyia, Paphos district");
  });
});

describe("Aphrodite's place_info", () => {
  it("answers where a place is, with the name visitors know", async () => {
    const g = (await runTool("place_info", { name: "Yermasoyia" }, ctx)) as Out;
    expect(g.name).toBe("Germasogeia"); expect(g.district).toBe("Limassol"); expect(g.municipality).toBe("Amathous municipality"); expect(g.greek).toBe("Γερμασόγεια"); expect(g.listed_with_us).toBeGreaterThan(40);
    const p = (await runTool("place_info", { name: "Protaras" }, ctx)) as Out;
    expect(p.name).toBe("Protaras"); expect(p.part_of).toBe("Paralimni"); expect(p.listed_with_us).toBeGreaterThan(100);
    const l = (await runTool("place_info", { name: "Λεμεσός" }, ctx)) as Out;
    expect(l.name).toBe("Limassol"); expect(l.official_name).toBe("Lemesos");
  });
  it("asks when two villages share a name, stays silent on unconfirmed links and out of the north", async () => {
    expect(((await runTool("place_info", { name: "Sotira" }, ctx)) as Out).ask).toMatch(/Famagusta.*Limassol|Limassol.*Famagusta/);
    expect(((await runTool("place_info", { name: "Sotira", area: "Limassol" }, ctx)) as Out).district).toBe("Limassol");
    const pern = (await runTool("place_info", { name: "Pernera" }, ctx)) as Out;
    expect(pern.part_of).toBeUndefined(); expect(pern.note).toMatch(/not confirmed/);
    expect(((await runTool("place_info", { name: "Kyrenia" }, ctx)) as Out).error).toMatch(/north/);
    expect(((await runTool("place_info", { name: "Narnia" }, ctx)) as Out).not_found).toBeTruthy();
  });
});
