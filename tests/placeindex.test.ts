import { describe, expect, it } from "vitest";
import businesses from "@data/businesses.json";
import { INDEX_PLACES, INDEX_POPULAR, INDEX_UNMAPPED, foldName, placeByCode, placeFor } from "@/lib/placeIndex";

const BIZ = businesses as unknown as { tw?: string; d?: string }[];

describe("the place index", () => {
  it("holds the 406 official places and Kalopanayiotis, each once, in the five districts", () => {
    expect(INDEX_PLACES.length).toBe(407);
    expect(new Set(INDEX_PLACES.map((p) => p.c)).size).toBe(407);
    expect(new Set(INDEX_PLACES.map((p) => p.d))).toEqual(new Set(["Nicosia", "Limassol", "Larnaca", "Paphos", "Famagusta"]));
    expect(INDEX_PLACES.filter((p) => p.t === "seat").length).toBe(20);
    for (const p of INDEX_PLACES) expect(p.c).toMatch(/^[1-6]\d{7}$/);
    for (const p of INDEX_PLACES) expect(p.c[0]).not.toBe("2"); // nothing in Kyrenia district
  });
  it("keeps the names visitors know on screen and still understands the official ones", () => {
    for (const [shown, official] of [["Limassol", "Lemesos"], ["Paphos", "Pafos"], ["Nicosia", "Lefkosia"], ["Larnaca", "Larnaka"], ["Ayia Napa", "Agia Napa"], ["Peyia", "Pegeia"], ["Polis", "Poli Chrysochous"], ["Platres", "Pano Platres"]]) {
      const p = placeFor(shown)!;
      expect(p.n).toBe(shown);
      expect(placeFor(official)!.c).toBe(p.c);
    }
    // a resort name is never relabelled: it points at its official place and stays a name of its own
    expect(INDEX_POPULAR.find((x) => x.n === "Protaras")!.in).toBe(placeFor("Paralimni")!.c);
    expect(placeFor("Protaras")!.c).toBe(placeFor("Paralimni")!.c);
    expect(INDEX_PLACES.some((p) => p.n === "Protaras")).toBe(false);
  });
  it("understands the spellings on our own records", () => {
    for (const [a, b] of [["Yermasoyia", "Germasogeia"], ["Oroklini", "Voroklini"], ["Strovoos", "Strovolos"], ["Lythrodondas", "Lythrodontas"], ["Kato Paphos", "Paphos"], ["Coral Bay", "Peyia"], ["K. Lakatamia", "Lakatamia"], ["Vasa Koilaniou", "Vasa (Koilaniou)"], ["Eba", "Empa"]]) expect(placeFor(a)?.c, a).toBe(placeFor(b)!.c);
  });
  it("understands Greek, with or without accents, and the official localities", () => {
    expect(INDEX_PLACES.every((p) => p.el)).toBe(true);
    for (const [el, en] of [["Γερμασόγεια", "Germasogeia"], ["ΛΕΜΕΣΟΣ", "Limassol"], ["Παραλίμνι", "Paralimni"], ["Αγια Ναπα", "Ayia Napa"], ["Πρωταράς", "Protaras"], ["Λατσί", "Polis"], ["Κάτω Πάφος", "Paphos"]]) expect(placeFor(el)?.c, el).toBe(placeFor(en)!.c);
    for (const p of INDEX_PLACES) expect(p.el, p.o).not.toMatch(/[A-Za-z]/); // the workbook has three names with a Latin letter in them
    // confirmed by the Statistical Service's localities list: these are no longer "unsure"
    for (const n of ["Protaras", "Coral Bay", "Latchi"]) expect(INDEX_POPULAR.find((x) => x.n === n)!.unsure).toBeUndefined();
    expect(placeFor("Latchi")!.o).toBe("Poli Chrysochous");
    for (const n of ["Pernera", "Kapparis"]) expect(INDEX_POPULAR.find((x) => x.n === n)!.unsure).toBe(true);
  });
  it("never guesses between two villages with one name", () => {
    expect(placeFor("Sotira")).toBeNull();
    expect(placeFor("Sotira", "protaras")!.d).toBe("Famagusta");
    expect(placeFor("Sotira", "limassol")!.d).toBe("Limassol");
    expect(placeFor("Episkopi", "paphos")!.d).toBe("Paphos");
    expect(placeFor("Kyrenia")).toBeNull();
    expect(placeFor("")).toBeNull();
  });
  it("places at least 93 in every 100 business records, and no new town name slips in unreviewed", () => {
    let placed = 0; const loose = new Map<string, number>();
    for (const b of BIZ) {
      if (!b.tw || b.tw === "Not specified") continue;
      if (placeFor(b.tw, b.d)) placed++; else loose.set(b.tw, (loose.get(b.tw) ?? 0) + 1);
    }
    expect(placed / BIZ.length).toBeGreaterThan(0.93);
    // every loose name is on the reviewed backlog the builder wrote: a new one means run the builder and look at it
    for (const name of loose.keys()) expect(INDEX_UNMAPPED[name], `"${name}" is on business records but not in the place index or its backlog`).toBeGreaterThan(0);
  });
  it("carries centres only as estimates inside the Republic, and can be read back by code", () => {
    const withCentre = INDEX_PLACES.filter((p) => p.e);
    expect(withCentre.length).toBeGreaterThan(70);
    for (const p of withCentre) { expect(p.e![0]).toBeGreaterThan(34.5); expect(p.e![0]).toBeLessThan(35.25); expect(p.e![1]).toBeGreaterThan(32.2); expect(p.e![1]).toBeLessThan(34.1); }
    expect(placeByCode(placeFor("Lefkara")!.c)!.m).toBe("Lefkara");
    expect(foldName("Γερμασόγεια")).toBe("γερμασογεια");
  });
});
