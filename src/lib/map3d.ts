// The 3D scene (first release: Protaras Riviera). A static app under /3d/protaras, outside the Next router, so links to it are plain <a>.
// data/map3d.json lists the hotels the scene can open: written from the scene's own hotel layer, Protaras and Paralimni only.
import M from "../../data/map3d.json";
import More from "../../data/map3d_more.json";

const IDS = new Set<string>(M.hotels as string[]);
const TAG = "utm_source=site&utm_medium=3d&utm_campaign=riviera-3d";
export const MAP3D_NAME = M.name as string;
/** The scene opened on one hotel, or null when the scene does not hold it (no button rather than a dead link). */
// The later scenes (Paphos, Ayia Napa): data/map3d_more.json, each with the hotels its own layer holds. A hotel in two scenes opens in the first that lists it (Protaras first).
const MORE = (More as { scenes: { scene: string; name: string; path: string; hotels: string[]; js?: string; css?: string; meta?: string }[] }).scenes.map((s) => ({ ...s, ids: new Set(s.hotels) }));
function sceneOf(id: string) { return MORE.find((s) => s.ids.has(id)) ?? null; }
export function map3dFor(id: string): string | null {
  if (IDS.has(id)) return `${M.path}?h=${encodeURIComponent(id)}&${TAG}`;
  const s = sceneOf(id); return s ? `${s.path}?h=${encodeURIComponent(id)}&utm_source=site&utm_medium=3d&utm_campaign=${s.scene}-3d` : null;
}
/** The scene a hotel opens in ("protaras", "paphos", "ayianapa"), or null. The door wears that scene's own still and warms its own files. */
export function map3dSceneOf(id: string): string | null { return IDS.has(id) ? (M.scene as string) : sceneOf(id)?.scene ?? null; }
/** A later scene opened on its whole coast, by its id ("paphos", "ayianapa"). */
export function map3dScene(scene: string): { href: string; name: string; count: number } | null { const s = MORE.find((x) => x.scene === scene); return s ? { href: `${s.path}?utm_source=site&utm_medium=3d&utm_campaign=${s.scene}-3d`, name: s.name, count: s.hotels.length } : null; }
/** The scene opened on the whole coast. */
export function map3dHome(): string { return `${M.path}?${TAG}`; }
export const MAP3D_COUNT = IDS.size;
/** What the door warms up before the tap, for one scene: the page and its small index first, the engine only on a good connection. */
export type Warm = { page: string; meta: string; js: string; css: string; name: string };
export function map3dWarm(scene = M.scene as string): Warm {
  const s = MORE.find((x) => x.scene === scene);
  return s ? { page: s.path, meta: s.meta ?? "", js: s.js ?? "", css: s.css ?? "", name: s.name } : { page: M.path as string, meta: "/city/meta.json", js: (M as { js?: string }).js ?? "", css: (M as { css?: string }).css ?? "", name: `${M.name} in 3D` };
}
