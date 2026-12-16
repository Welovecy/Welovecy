import { describe, expect, it } from "vitest";
import M from "../data/map3d.json";
import B from "../data/businesses.json";
import { map3dFor } from "../src/lib/map3d";

describe("3D scene door", () => {
  const byId = new Map((B as { i: string; g: string }[]).map((b) => [b.i, b]));
  it("only opens for hotels the scene holds, all real places to stay on our register", () => {
    expect(M.hotels.length).toBeGreaterThan(50);
    for (const id of M.hotels) { const b = byId.get(id); expect(b, id).toBeTruthy(); expect(["hotel", "apart"], id).toContain(b!.g); }
  });
  it("gives no link for a hotel outside the scene (Adams Beach is in Ayia Napa)", () => { expect(map3dFor("cy-00011")).toBeNull(); expect(map3dFor(M.hotels[0])).toContain("/3d/protaras?h="); });
});
