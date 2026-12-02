import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { tripHref, tripToken, tripTokens } from "@/lib/tripLink";
import { tripPlan, tripStops } from "@/lib/trip";
import { ogFor } from "@/lib/og";

describe("Our trip links", () => {
  it("only our own pages go into a link", () => {
    expect(tripToken("/places/nissi")).toBe("p.nissi");
    expect(tripToken("/listing/bea-00986")).toBe("l.bea-00986");
    expect(tripToken("https://evil.example/x")).toBeNull();
    expect(tripTokens("p.nissi~x.bad~p.nissi~<script>")).toEqual(["p.nissi"]);
  });
  it("a trip opens grouped by area with drive estimates", () => {
    const href = tripHref(["/places/nissi", "/places/konnos", "/places/sea-caves", "/places/kourion"]);
    const stops = tripStops(new URLSearchParams(href.split("?")[1]).get("p"));
    expect(stops.length).toBe(4);
    const plan = tripPlan(stops);
    expect(plan.length).toBeGreaterThan(1);
    expect(plan.flatMap((a) => a.stops).some((s) => s.leg && s.leg.min > 0)).toBe(true);
  });
  it("the share card counts the places", () => {
    expect(ogFor("/trip?p=p.nissi~p.konnos").eyebrow.startsWith("2 places")).toBe(true);
  });
});
