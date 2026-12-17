import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { existsSync } from "node:fs";
import { join } from "node:path";
import { LOCAL, LOCAL_MAX_PHOTOS, localGroups, photosOf, whatOf } from "@/lib/local";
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
      if (b.src) { expect(b.sid).toBe(""); expect(b.src.u).toMatch(/^https:\/\//); expect(b.src.on).toMatch(/^\d{4}-\d\d-\d\d$/); expect(b.about).not.toMatch(/€|\bbest\b|\bopen now\b/i); } else expect(b.sid).toMatch(/^[0-9a-f-]{36}$/);
    }
  });
  it("a free profile shows at most three photos, and every one is a file we host", () => {
    for (const b of LOCAL) {
      expect(b.photos.length).toBeLessThanOrEqual(LOCAL_MAX_PHOTOS);
      if (!b.partner) expect(photosOf(b).length).toBe(b.photos.length);
      for (const p of b.partner?.gallery ?? []) expect(existsSync(join(process.cwd(), "public", p.f))).toBe(true);
      for (const o of b.partner?.offers ?? []) { expect(o.d).not.toMatch(/€|\beuros?\b/i); if (o.href) expect(o.href).toMatch(/^https:\/\//); }
      for (const p of b.photos) { expect(p.f.startsWith("/img/local/")).toBe(true); expect(existsSync(join(process.cwd(), "public", p.f))).toBe(true); }
    }
  });
  it("never holds the sender's email, and never an em dash", () => {
    const all = JSON.stringify(LOCAL.map(({ about, ...rest }) => rest));
    expect(all).not.toMatch(/[^\s"]+@[^\s"]+\.[a-z]{2,}/i);
    expect(JSON.stringify(LOCAL)).not.toContain("—");
  });
  it("a partner is listed in the same order as everyone else: depth, not rank", () => {
    for (const [, list] of localGroups()) expect(list.map((b) => b.n)).toEqual([...list].map((b) => b.n).sort((a, b) => a.localeCompare(b)));
  });
  it("draws each business its own share card", async () => {
    const { ogFor } = await import("@/lib/og");
    for (const b of LOCAL) { const c = ogFor(`/local/${b.slug}`); expect(c.title).toBe(b.n); expect(c.eyebrow).toContain(b.area); }
  });
  it("says what a business does even when the form's kinds did not fit", () => {
    for (const b of LOCAL) expect(whatOf(b)).not.toBe("Something else");
    expect(localGroups().flatMap(([, l]) => l).length).toBe(LOCAL.length);
  });
});
