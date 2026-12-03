import { describe, expect, it } from "vitest";
import { askFromSearch, withoutAsk } from "@/lib/askLink";

describe("ask links", () => {
  it("does nothing without ask", () => expect(askFromSearch("?q=hello").open).toBe(false));
  it("opens with a question", () => expect(askFromSearch("?ask=1&q=Which+pharmacy+is+open+tonight+in+Paphos")).toEqual({ open: true, q: "Which pharmacy is open tonight in Paphos" }));
  it("opens empty", () => expect(askFromSearch("?ask=1")).toEqual({ open: true, q: undefined }));
  it("keeps the question plain and short", () => {
    const q = askFromSearch("?ask=1&q=" + encodeURIComponent("<b>hi</b>\n" + "x".repeat(400))).q!;
    expect(q).not.toMatch(/[<>\n]/); expect(q.length).toBeLessThanOrEqual(200);
  });
  it("cleans the address but keeps campaign tags", () => expect(withoutAsk("https://www.welovecy.com/?ask=1&q=a+b&utm_source=fb_page#x")).toBe("/?utm_source=fb_page#x"));
});
