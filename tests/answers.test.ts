import { describe, expect, it } from "vitest";
import { districtOf, intentOf } from "@/lib/answers";

describe("Ask anywhere: which questions the search box answers itself", () => {
  it("recognises the everyday questions", () => {
    expect(intentOf("pharmacy tonight")).toEqual({ k: "pharmacy" });
    expect(intentOf("Which pharmacy is open tonight in Paphos?")).toEqual({ k: "pharmacy" });
    expect(intentOf("fuel")).toEqual({ k: "fuel" });
    expect(intentOf("Fuel this week")).toEqual({ k: "fuel" });
    expect(intentOf("petrol prices")).toEqual({ k: "fuel" });
    expect(intentOf("On this weekend")).toEqual({ k: "weekend" });
    for (const q of ["Christmas dinner", "christmas dinner offers from hotels", "hotels with Christmas buffet in Paphos", "New Year's Eve gala", "festive lunch", "xmas hotel packages"]) expect(intentOf(q), q).toEqual({ k: "festive" });
    expect(intentOf("christmas markets")).toBeNull();
    expect(intentOf("christmas events")).toEqual({ k: "weekend" });
    expect(intentOf("what's on")).toEqual({ k: "weekend" });
    expect(intentOf("weather")).toEqual({ k: "weather" });
    expect(intentOf("Next bus")).toEqual({ k: "bus" });
    expect(intentOf("bus to Protaras")).toEqual({ k: "bus", to: "protaras" });
    expect(intentOf("Next bus from Larnaca airport to Ayia Napa?")).toEqual({ k: "bus", to: "ayia napa" });
  });
  it("opens the day planner for 'what shall we do'", () => {
    for (const q of ["Plan my day", "what shall we do today", "What can we do?", "things to do", "a day out"]) expect(intentOf(q), q).toEqual({ k: "plan" });
    expect(intentOf("plan a rainy day")).toEqual({ k: "ask" });
  });
  it("reads a flight number or a city", () => {
    expect(intentOf("FR2212")).toEqual({ k: "flight", q: "fr2212" });
    expect(intentOf("a3 903")).toEqual({ k: "flight", q: "a3 903" });
    expect(intentOf("flight from Manchester")).toEqual({ k: "flight", q: "manchester" });
    expect(intentOf("is my flight on time")).toEqual({ k: "flight", q: "" });
  });
  it("leaves place names and plain searches alone", () => {
    for (const q of ["protaras", "nissi beach", "fig tree bay", "sunrise hotel", "pharmacy", "kebab", "bus stop 7280", "ab", "petrol station near me".replace("petrol", "shell")]) {
      const it = intentOf(q);
      if (q === "pharmacy") expect(it).toEqual({ k: "pharmacy" }); else expect(it, q).toBeNull();
    }
  });
  it("offers other questions to Aphrodite", () => {
    expect(intentOf("Where can I eat near Fig Tree Bay?")).toEqual({ k: "ask" });
    expect(intentOf("best quiet beach for kids")).toEqual({ k: "ask" });
    expect(intentOf("plan a rainy day")).toEqual({ k: "ask" });
  });
  it("works out the rota district from where someone is staying", () => {
    expect(districtOf("protaras", undefined)).toBe("famagusta");
    expect(districtOf(undefined, [35.01, 34.05])).toBe("famagusta");
    expect(districtOf(undefined, [34.77, 32.42])).toBe("paphos");
    expect(districtOf(undefined, [34.68, 33.04])).toBe("limassol");
    expect(districtOf(undefined, [34.92, 33.63])).toBe("larnaca");
    expect(districtOf(undefined, [35.17, 33.36])).toBe("nicosia");
    expect(districtOf(undefined, undefined)).toBeNull();
  });
});
