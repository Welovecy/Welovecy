// The 3D scene (first release: Protaras Riviera). A static app under /3d/protaras, outside the Next router, so links to it are plain <a>.
// data/map3d.json lists the hotels the scene can open: written from the scene's own hotel layer, Protaras and Paralimni only.
import M from "../../data/map3d.json";

const IDS = new Set<string>(M.hotels as string[]);
const TAG = "utm_source=site&utm_medium=3d&utm_campaign=riviera-3d";
export const MAP3D_NAME = M.name as string;
/** The scene opened on one hotel, or null when the scene does not hold it (no button rather than a dead link). */
export function map3dFor(id: string): string | null { return IDS.has(id) ? `${M.path}?h=${encodeURIComponent(id)}&${TAG}` : null; }
/** The scene opened on the whole coast. */
export function map3dHome(): string { return `${M.path}?${TAG}`; }
export const MAP3D_COUNT = IDS.size;
/** What the door warms up before the tap: the page and its two small files first, the engine only on a good connection. */
export const MAP3D_WARM = { page: M.path as string, meta: "/city/meta.json", js: (M as { js?: string }).js ?? "", css: (M as { css?: string }).css ?? "" };
