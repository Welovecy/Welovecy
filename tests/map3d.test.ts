import { describe, expect, it } from "vitest";
import M from "../data/map3d.json";
import B from "../data/businesses.json";
import { existsSync, readFileSync } from "node:fs";
import { map3dFor, map3dSceneOf, map3dWarm } from "../src/lib/map3d";
import More from "../data/map3d_more.json";

describe("3D scene door", () => {
  const byId = new Map((B as { i: string; g: string }[]).map((b) => [b.i, b]));
  it("only opens for hotels the scene holds, all real places to stay on our register", () => {
    expect(M.hotels.length).toBeGreaterThan(50);
    for (const id of M.hotels) { const b = byId.get(id); expect(b, id).toBeTruthy(); expect(["hotel", "apart"], id).toContain(b!.g); }
  });
  it("opens each hotel in its own scene, and gives no link for a hotel in none (Miramare is in Limassol)", () => { expect(map3dFor("cy-01746")).toBeNull(); expect(map3dFor(M.hotels[0])).toContain("/3d/protaras?h="); expect(map3dFor("cy-00011")).toContain("/3d/ayianapa?h="); expect(map3dSceneOf("cy-00011")).toBe("ayianapa"); expect(map3dSceneOf(M.hotels[0])).toBe("protaras"); expect(map3dSceneOf("cy-01746")).toBeNull(); });
  it("has, for every scene, the page, both stills and the files its door warms up (a renamed bundle must not leave a dead address)", () => {
    for (const sc of ["protaras", ...More.scenes.map((x) => x.scene)]) { const w = map3dWarm(sc); expect(w.page).toBe(`/3d/${sc}`); expect(w.name.length).toBeGreaterThan(5);
      for (const f of [`${w.page}/index.html`, `${w.page}/day.jpg`, `${w.page}/dusk.jpg`, w.js, w.css, `${w.meta}.gz`]) expect(existsSync(`public${f}`), f).toBe(true);
      const html = readFileSync(`public${w.page}/index.html`, "utf8") as string; expect(html, sc).toContain(w.js); expect(html, sc).toContain(w.css); expect(html, sc).toContain("noindex"); }
  });
  it("lists only real places to stay in the later scenes, none of them twice", () => { const seen = new Set<string>(M.hotels); for (const sc of More.scenes) { expect(sc.hotels.length).toBeGreaterThan(40); for (const id of sc.hotels) { const b = byId.get(id); expect(b, id).toBeTruthy(); expect(["hotel", "apart"], id).toContain(b!.g); expect(seen.has(id), id).toBe(false); seen.add(id); } } });
});
