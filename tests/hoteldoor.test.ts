import { describe, expect, it } from "vitest";
import { hotelDoor, type DoorEntry } from "@/lib/hotelDoor";

const L: DoorEntry[] = [
  { t: "h", n: "Adams Beach", h: "/listing/cy-00011/around", s: "Hotel · 5-star · Ayia Napa · see what's around" },
  { t: "h", n: "St. George Beach & Spa", h: "/listing/cy-02801/around", s: "Hotel · Chloraka · see what's around" },
  { t: "h", n: "Mayfair", h: "/listing/cy-02988/around", s: "Hotel · Paphos · see what's around" },
  { t: "h", n: "Mayfair", h: "/listing/cy-03015/around", s: "Hotel apartments · Paphos · see what's around" },
  { t: "h", n: "Columbia Beach", h: "/listing/cy-01715", s: "Hotel · Pissouri" },
  { t: "p", n: "Coral Bay", h: "/places/coral-bay", s: "Beach · Paphos" },
  { t: "v", n: "Adams Tavern", h: "/listing/cy-09999", s: "Restaurant · Ayia Napa" },
];

describe("a hotel name typed on the homepage", () => {
  it("opens that hotel's around page when it names one hotel", () => {
    expect(hotelDoor("Adams Beach", L)).toBe("/listing/cy-00011/around");
    expect(hotelDoor("adams beach hotel", L)).toBe("/listing/cy-00011/around");
    expect(hotelDoor("St George Beach Hotel & Spa", L)).toBe("/listing/cy-02801/around");
  });
  it("opens the hotel page itself when the hotel has no pin, so no around page", () => {
    expect(hotelDoor("Columbia Beach", L)).toBe("/listing/cy-01715");
  });
  it("lets the visitor pick when two hotels share the name or other places match", () => {
    expect(hotelDoor("Mayfair", L)).toBe("search");
    expect(hotelDoor("bay", L)).toBeNull();
    expect(hotelDoor("adams tavern", L)).toBe("search");
  });
  it("takes the short name people use", () => {
    expect(hotelDoor("adams", L)).toBe("/listing/cy-00011/around");
  });
  it("leaves questions, filler and unknown names to Aphrodite", () => {
    expect(hotelDoor("beach hotel", L)).toBeNull();
    expect(hotelDoor("Zzyzx Palace", L)).toBeNull();
    expect(hotelDoor("what is the best beach for children near Protaras this week", L)).toBeNull();
  });
});
