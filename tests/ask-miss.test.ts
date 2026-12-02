import { describe, expect, it } from "vitest";
import { NO_ANSWER, PERSONAL, topicOf, emptyOut } from "@/lib/ask/miss";

describe("Ask miss", () => {
  it("spots an answer that doesn't answer", () => {
    expect(NO_ANSWER.test("Sorry, I couldn't find a bus to Kakopetria on Sundays.")).toBe(true);
    expect(NO_ANSWER.test("The 101 leaves at 09:15 from the harbour.")).toBe(false);
  });
  it("keeps personal questions out", () => {
    expect(PERSONAL.test("my son needs a doctor, we are at [n]")).toBe(true);
    expect(PERSONAL.test("is there a bus from Paphos to Polis on Sunday")).toBe(false);
  });
  it("files questions by topic", () => {
    expect(topicOf("is there a bus to Polis")).toBe("buses");
    expect(topicOf("can I fly a drone at Kourion")).toBe("rules");
    expect(topicOf("something odd")).toBe("other");
  });
  it("knows an empty tool result", () => {
    expect(emptyOut({ total: 0, results: [] })).toBe(true);
    expect(emptyOut({ error: "tool failed" })).toBe(true);
    expect(emptyOut({ total: 3, results: [{ n: "x" }] })).toBe(false);
  });
});
