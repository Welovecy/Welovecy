import { describe, expect, it } from "vitest";
import M from "../data/map3d.json";
import B from "../data/businesses.json";
import { map3dFor, map3dPlain } from "../src/lib/map3d";
import More from "../data/map3d_more.json";

describe("3D scene door", () => {
  const byId = new Map((B as { i: string; g: string }[]).map((b) => [b.i, b]));
  it("only opens for hotels the scene holds, all real places to stay on our register", () => {
    expect(M.hotels.length).toBeGreaterThan(50);
    for (const id of M.hotels) { const b = byId.get(id); expect(b, id).toBeTruthy(); expect(["hotel", "apart"], id).toContain(b!.g); }
  });
  it("opens each hotel in its own scene, and gives no link for a hotel in none (Miramare is in Limassol)", () => { expect(map3dFor("cy-01746")).toBeNull(); expect(map3dFor(M.hotels[0])).toContain("/3d/protaras?h="); expect(map3dFor("cy-00011")).toContain("/3d/ayianapa?h="); expect(map3dPlain("cy-00011")).toBe(true); expect(map3dPlain(M.hotels[0])).toBe(false); });
  it("lists only real places to stay in the later scenes, none of them twice", () => { const seen = new Set<string>(M.hotels); for (const sc of More.scenes) { expect(sc.hotels.length).toBeGreaterThan(40); for (const id of sc.hotels) { const b = byId.get(id); expect(b, id).toBeTruthy(); expect(["hotel", "apart"], id).toContain(b!.g); expect(seen.has(id), id).toBe(false); seen.add(id); } } });
});
