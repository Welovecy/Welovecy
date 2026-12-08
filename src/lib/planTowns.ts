import { BUSINESSES } from "./data";
import { TOWNS, type PlanTown } from "./planner";

/** Spellings that mean a town we already list, and names that are not towns. */
const SAME: Record<string, string> = { "Λευκωσία": "Nicosia", "Στρόβολος": "Strovolos", "Μενεού": "Meneou", "Πάφος": "Paphos", "Άγιος Δομέτιος": "Agios Dometios", Egkomi: "Engomi", Yermasoyia: "Germasogeia", "Pano Platres": "Platres" };
const NOT_TOWNS = new Set(["Not specified", "Larnaca Airport", "Marina"]);
const mid = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/**
 * Towns and villages the day planner can start from, beyond the eight main ones: every town where we
 * hold at least three pinned records. The centre is the middle of those pins (an estimate, good enough
 * for drive times). Not an official list of communities; that research is still to come.
 */
export function planTowns(): PlanTown[] {
  const by = new Map<string, { lat: number[]; lng: number[]; d: Map<string, number> }>();
  for (const b of BUSINESSES) {
    if (!b.ll || b.pr === "area" || !b.tw || NOT_TOWNS.has(b.tw)) continue;
    const n = SAME[b.tw] ?? b.tw;
    const t = by.get(n) ?? { lat: [] as number[], lng: [] as number[], d: new Map<string, number>() };
    t.lat.push(b.ll[0]); t.lng.push(b.ll[1]); t.d.set(b.d, (t.d.get(b.d) ?? 0) + 1);
    by.set(n, t);
  }
  const main = new Set(TOWNS.map((x) => x.n));
  const out: PlanTown[] = [];
  for (const [n, t] of by) {
    if (t.lat.length < 3 || main.has(n) || n === "Polis" || n === "Latchi") continue;
    const d = [...t.d].sort((a, b) => b[1] - a[1])[0][0];
    out.push({ n, d, ll: [Math.round(mid(t.lat) * 1e4) / 1e4, Math.round(mid(t.lng) * 1e4) / 1e4] });
  }
  return out.sort((a, b) => a.n.localeCompare(b.n));
}
