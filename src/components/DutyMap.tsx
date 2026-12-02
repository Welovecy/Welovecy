import { ISLAND_PATH, toMap } from "@/lib/island";
import type { DutyCard } from "./DutyCards";

/**
 * Tonight's duty pharmacies on the coastline, so you can see at a glance which is nearer.
 * The rota gives street addresses, so most pins are approximate (shown as rings).
 */
export function DutyMap({ items, name }: { items: DutyCard[]; name: string }) {
  const pts = items.filter((x) => x.ll).map((x) => ({ x, p: toMap(x.ll!) }));
  if (!pts.length) return null;
  const xs = pts.map((v) => v.p[0]), ys = pts.map((v) => v.p[1]);
  // frame the pins with room around them, never tighter than a stretch of coast
  let w = Math.max(...xs) - Math.min(...xs) + 16, h = Math.max(...ys) - Math.min(...ys) + 14;
  w = Math.max(w, 64); h = Math.max(h, w * 0.5); w = Math.max(w, h * 2);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const vb = `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  const r = w / 90;
  const approx = pts.some((v) => v.x.approx);
  // pins in the same few streets share one label, so names never pile on top of each other
  const clusters: { p: [number, number]; names: string[]; label: string; left: boolean }[] = [];
  for (const { x, p } of pts) {
    const c = clusters.find((k) => Math.hypot(k.p[0] - p[0], k.p[1] - p[1]) < r * 3);
    if (c) c.names.push(x.town); else clusters.push({ p, names: [x.town], label: "", left: false });
  }
  for (const c of clusters) {
    const count = new Map<string, number>();
    for (const n of c.names) count.set(n, (count.get(n) ?? 0) + 1);
    const names = [...count].map(([n, k]) => (k > 1 ? `${n} (${k})` : n)).join(", ");
    c.label = names.length <= 22 ? names : `${c.names.length} pharmacies`;
    // flip to the left when the text would run off the right edge
    c.left = c.p[0] + r * 3.2 + c.label.length * r * 2.3 > cx + w / 2;
  }
  return (
    <figure className="duty-map">
      <svg viewBox={vb} role="img" aria-label={`Map of tonight's duty pharmacies in ${name}`} preserveAspectRatio="xMidYMid meet">
        <path d={ISLAND_PATH} className="dm-land" />
        {pts.map(({ x, p }) => (x.approx
          ? <circle key={x.key} cx={p[0]} cy={p[1]} r={r * 2.2} className="dm-ring" strokeWidth={r * 0.7} />
          : <circle key={x.key} cx={p[0]} cy={p[1]} r={r * 1.6} className="dm-pin" strokeWidth={r * 0.5} />))}
        {clusters.map((c) => (
          <text key={c.label} x={c.p[0] + (c.left ? -r * 3.2 : r * 3.2)} y={c.p[1] + r * 1.3} textAnchor={c.left ? "end" : "start"} className="dm-label" fontSize={r * 4}>{c.label}</text>
        ))}
      </svg>
      <figcaption className="tag">{approx ? "Rings are approximate: the rota gives the street, not the door. Check the address or call." : "Pins from the pharmacy's listing."}</figcaption>
    </figure>
  );
}
