import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { campaignOf } from "@/lib/campaign";
import { ogFor } from "@/lib/og";

describe("campaign tags", () => {
  it("reads the campaign name from a tagged link", () => {
    expect(campaignOf("?utm_source=facebook&utm_medium=group&utm_campaign=hotel")).toEqual({ name: "hotel", from: "facebook" });
    expect(campaignOf("?when=tonight&utm_source=facebook&utm_campaign=answers")).toEqual({ name: "answers", from: "facebook" });
    expect(campaignOf("?utm_source=sticker")).toEqual({ name: "sticker", from: "sticker" });
  });
  it("ignores untagged links and anything that is not a short plain name", () => {
    expect(campaignOf("")).toBeNull();
    expect(campaignOf("?q=pharmacy")).toBeNull();
    expect(campaignOf("?utm_campaign=John%20Smith")).toBeNull();
    expect(campaignOf("?utm_campaign=" + "a".repeat(40))).toBeNull();
    expect(campaignOf("?utm_campaign=<script>")).toBeNull();
  });
});

describe("cards made from our data", () => {
  it("a month card carries the coast, the sea and the sun", () => {
    const c = ogFor("/weather/january");
    expect(c.title).toBe("Cyprus in January");
    expect(c.chips).toHaveLength(3);
    expect(c.chips[0]).toMatch(/^\d+°C by day on the coast$/);
    expect(c.chips[1]).toMatch(/^Sea \d+°C$/);
    expect(c.chips[2]).toMatch(/^About \d+ hours of sun a day$/);
  });
  it("the fuel card leads with how far unleaded moved, and three averages", () => {
    const c = ogFor("/petrol");
    expect(c.title).toMatch(/^(Unleaded is (down|up) \d+ cents?\.|Same litre, different price\.)$/);
    expect(c.chips).toHaveLength(3);
    for (const x of c.chips) expect(x).toMatch(/€\d\.\d{3}$/);
  });
});
