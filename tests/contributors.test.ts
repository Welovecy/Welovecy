import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CONTRIBUTORS, SPOTS, placeOf, badge } from "@/lib/contributors";

describe("Founding Contributors data", () => {
  it("numbers are unique and within the founding spots", () => {
    const nos = CONTRIBUTORS.map((c) => c.no);
    expect(new Set(nos).size).toBe(nos.length);
    for (const n of nos) expect(n >= 1 && n <= SPOTS).toBe(true);
  });
  it("every photo and face is a file we host or an approved private photo", () => {
    for (const c of CONTRIBUTORS) for (const f of [c.avatar, ...c.photos.map((p) => p.f)]) {
      if (f.startsWith("/api/cimg/")) { expect(f).toMatch(/^\/api\/cimg\/[0-9a-f-]{36}\/(avatar|\d{1,2})$/); continue; }
      expect(f.startsWith(`/img/contributors/${c.slug}/`)).toBe(true);
      expect(existsSync(join(process.cwd(), "public", f))).toBe(true);
    }
  });
  it("never holds private details", () => {
    expect(JSON.stringify(CONTRIBUTORS)).not.toMatch(/@[^\s"]+\.[a-z]{2,}/i);
  });
  it("links a photo to our page for the place, or keeps their words", () => {
    expect(placeOf("place-nissi")?.href).toBe("/places/nissi");
    expect(placeOf(undefined, "My village")).toEqual({ name: "My village" });
    expect(placeOf("place-not-a-place", undefined)).toBeNull();
  });
  it("badge reads like the sketch", () => {
    expect(badge({ no: 7 } as never)).toBe("Founding Contributor · No. 07 of 20");
  });
});

import { displayName } from "@/lib/contributorLimits";
describe("names on the site", () => {
  it("first name and last initial", () => {
    expect(displayName("Pearl Antoniou")).toBe("Pearl A.");
    expect(displayName("  maria  van der berg ")).toBe("maria B.");
    expect(displayName("Pearl")).toBe("Pearl");
  });
  it("no full surnames in the public data", () => {
    for (const c of CONTRIBUTORS) expect(c.name.split(" ").length <= 2 && (c.name.split(" ").length === 1 || /^[A-Z]\.$/.test(c.name.split(" ")[1]))).toBe(true);
  });
});
