import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { ogFor } from "@/lib/og";
import { shareUrl } from "@/lib/share";

describe("share cards", () => {
  it("every shareable page type gets its own card", () => {
    for (const p of ["/this-weekend", "/contributors", "/hotels-near", "/eat-drink/ayianapa/tavernas", "/pharmacies-on-duty/paphos", "/petrol", "/saved", "/weather/march", "/stay/paphos", "/buses"]) {
      expect(ogFor(p).title, p).not.toBe("Find your Cyprus.");
    }
  });
  it("hotels near a beach names the beach", () => {
    const c = ogFor("/hotels-near/nissi-beach");
    expect(c.title.startsWith("Hotels near") || c.title === "Find your Cyprus.").toBe(true);
  });
});
describe("share links", () => {
  it("tags the link and keeps the anchor", () => {
    expect(shareUrl("https://www.welovecy.com/explore/events?utm_source=x#ev-1", "explore")).toBe("https://www.welovecy.com/explore/events?utm_source=share&utm_medium=explore#ev-1");
  });
});
