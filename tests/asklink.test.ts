import { describe, expect, it } from "vitest";
import { askHref, askQuestion, ASK_MAX } from "@/lib/askLink";
import { campaignOf } from "@/lib/campaign";

describe("a link that opens Aphrodite on a question", () => {
  it("reads the question and keeps the campaign tag readable", () => {
    const href = askHref("What is open in Protaras this winter?", "aphrodite");
    const search = href.slice(href.indexOf("?"));
    expect(askQuestion(search)).toBe("What is open in Protaras this winter?");
    expect(campaignOf(search)).toEqual({ name: "aphrodite", from: "facebook" });
  });
  it("tidies what an address can carry", () => {
    expect(askQuestion("?q=" + encodeURIComponent("  buses\n to <b>Paphos</b>  "))).toBe("buses to b Paphos /b");
    expect(askQuestion("?q=" + "a".repeat(400))!.length).toBe(ASK_MAX);
    expect(askQuestion("?q=hi")).toBeNull();
    expect(askQuestion("?utm_campaign=x")).toBeNull();
  });
});
