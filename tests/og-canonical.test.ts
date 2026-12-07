import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { ogImage, ogCanonical } from "@/lib/og";

const search = (u: string) => new URL(u, "https://www.welovecy.com").searchParams;

describe("share card addresses", () => {
  it("our own card links are already canonical, so they never redirect", () => {
    for (const p of ["/", "/beaches", "/listing/cy-00105", "/updates/snow-on-troodos-first-of-the-season", "/petrol", "/partners/cy-cruises"]) {
      const u = ogImage(p);
      expect(ogCanonical(search(u))).toBe(new URL(u, "https://x").search);
    }
  });
  it("unknown pages and stray values fold into one address", () => {
    expect(ogCanonical(search("/api/og?p=/no-such-page-123&v=2"))).toBe("?p=%2F&v=2");
    expect(ogCanonical(search("/api/og?p=/beaches&v=2&junk=1"))).toBe("?p=%2Fbeaches&v=2");
    expect(ogCanonical(search("/api/og?p=/beaches/&v=2"))).toBe("?p=%2Fbeaches&v=2");
  });
});
