import { describe, expect, it } from "vitest";
import images from "../data/images.json";
import { licenceUrl, NO_LINK } from "@/lib/licences";

describe("photo licences", () => {
  it("every photo's licence links to its text, or needs no link", () => {
    const missing = Object.entries(images as Record<string, { l: string }>).filter(([, v]) => !licenceUrl(v.l) && !NO_LINK.has(v.l)).map(([k, v]) => `${k}: ${v.l}`);
    expect(missing).toEqual([]);
  });
});
