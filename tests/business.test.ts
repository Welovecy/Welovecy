import { describe, expect, it } from "vitest";
import { cleanLink, readBusiness } from "@/lib/business";

const sid = "0b9c2f4e-1a2b-4c3d-8e9f-001122334455";
const ok = { sid, mode: "new", name: "Blue Door Pottery", kind: "Shop or maker", area: "Paralimni", consent: true, contact: { name: "Maria G", email: "maria@example.com" } };

describe("business form", () => {
  it("accepts a new business with the essentials, and keeps private contact apart", () => {
    const r = readBusiness(ok, "2026-12-08T10:00:00Z");
    expect("doc" in r).toBe(true);
    if ("doc" in r) { expect(r.doc.mode).toBe("new"); expect(r.doc.contact.email).toBe("maria@example.com"); expect(r.doc.status).toBe("Not sure"); }
  });
  it("says what is missing in plain words", () => {
    expect(readBusiness({ ...ok, name: "" }, "x")).toEqual({ error: "Please tell us the name of the business." });
    expect(readBusiness({ ...ok, area: "" }, "x")).toEqual({ error: "Please tell us the town or area." });
    expect(readBusiness({ ...ok, consent: false }, "x")).toEqual({ error: "Please tick the box to say you speak for this business." });
    expect(readBusiness({ ...ok, contact: { name: "M", email: "nope" } }, "x")).toEqual({ error: "Please add your name and an email we can reply to." });
  });
  it("an update needs a page we hold and something to change", () => {
    expect("error" in readBusiness({ ...ok, mode: "claim", listing: "cy-02598" }, "x")).toBe(true);
    const r = readBusiness({ ...ok, mode: "claim", listing: "cy-02598", hours: "Mon to Sat 9 to 6" }, "x");
    expect("doc" in r && r.doc.listing).toBe("cy-02598");
    expect("error" in readBusiness({ ...ok, mode: "claim", listing: "../etc", hours: "x" }, "x")).toBe(true);
  });
  it("strips markup and keeps only real web links", () => {
    const r = readBusiness({ ...ok, about: "<script>alert(1)</script> Hand-thrown pots", web: "javascript:alert(1)", reviews: "g.page/bluedoor" }, "x");
    if ("doc" in r) { expect(r.doc.about).not.toMatch(/[<>]/); expect(r.doc.web).toBe(""); expect(r.doc.reviews).toBe("https://g.page/bluedoor"); }
    expect(cleanLink("ftp://x.y")).toBe("");
    expect(cleanLink("example.com/page")).toBe("https://example.com/page");
  });
});
