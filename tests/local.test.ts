import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { LOCAL, LOCAL_MAX_PHOTOS, localGroups, whatOf } from "@/lib/local";
import { BIZ_KINDS } from "@/lib/business";

describe("local businesses", () => {
  it("each has its own address on the site and the basics a page needs", () => {
    expect(new Set(LOCAL.map((b) => b.slug)).size).toBe(LOCAL.length);
    for (const b of LOCAL) {
      expect(b.slug).toMatch(/^[a-z0-9-]{3,60}$/);
      expect(b.n.length > 1 && b.area.length > 1 && b.about.length > 20).toBe(true);
      expect(BIZ_KINDS).toContain(b.kind);
      expect(b.phone || b.web).toBeTruthy();
      if (b.web) expect(b.web).toMatch(/^https:\/\//);
      if (b.reviews) expect(b.reviews).toMatch(/^https:\/\//);
      expect(b.sid).toMatch(/^[0-9a-f-]{36}$/);
    }
  });
  it("a free profile shows at most three photos, and every one is a file we host", () => {
    for (const b of LOCAL) {
      expect(b.photos.length).toBeLessThanOrEqual(LOCAL_MAX_PHOTOS);
      for (const p of b.photos) { expect(p.f.startsWith("/img/local/")).toBe(true); expect(existsSync(join(process.cwd(), "public", p.f))).toBe(true); }
    }
  });
  it("never holds the sender's email, and never an em dash", () => {
    const all = JSON.stringify(LOCAL.map(({ about, ...rest }) => rest));
    expect(all).not.toMatch(/[^\s"]+@[^\s"]+\.[a-z]{2,}/i);
    expect(JSON.stringify(LOCAL)).not.toContain("—");
  });
  it("says what a business does even when the form's kinds did not fit", () => {
    for (const b of LOCAL) expect(whatOf(b)).not.toBe("Something else");
    expect(localGroups().flatMap(([, l]) => l).length).toBe(LOCAL.length);
  });
});
