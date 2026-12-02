import { DESTINATIONS, getBusiness, getDest, getPlace, getPoi, photoFor, bizSub, poiSub, isStay, listingHref, placeHref, PLACE_BEACH } from "./data";
import { km, driveMinutes } from "./geo";
import { tripTokens } from "./tripLink";
import type { DestId, LL } from "./types";

export interface TripStop { href: string; n: string; sub: string; ll?: LL; dest?: DestId; img?: string; kind: "stay" | "eat" | "night" | "beach" | "sight" }
export interface TripLeg { from: string; min: number }
export interface TripArea { dest?: DestId; name: string; stops: (TripStop & { leg?: TripLeg })[] }

/** A trip link's places, from our own data only (unknown tokens are dropped). */
export function tripStops(param: string | null | undefined): TripStop[] {
  const out: TripStop[] = [];
  for (const t of tripTokens(param)) {
    if (t.startsWith("p.")) {
      const p = getPlace(t.slice(2));
      if (p) out.push({ href: placeHref(p.slug), n: p.name, sub: `${p.cat} · ${getDest(p.dest)?.name ?? ""}`, ll: p.ll, dest: p.dest, img: photoFor(`place-${p.slug}`)?.u, kind: PLACE_BEACH.has(p.slug) ? "beach" : "sight" });
      continue;
    }
    const id = t.slice(2);
    const b = getBusiness(id);
    if (b) { out.push({ href: listingHref(b.i), n: b.n, sub: bizSub(b), ll: b.pr ? undefined : b.ll, dest: b.d, img: photoFor(`biz-${b.i}`)?.u, kind: isStay(b) ? "stay" : b.g === "night" ? "night" : "eat" }); continue; }
    const r = getPoi(id);
    if (r) out.push({ href: listingHref(r.i), n: r.n, sub: [poiSub(r), r.tw].filter(Boolean).join(" · "), ll: r.ll, dest: r.d, img: photoFor(`${r.k === "beach" ? "beach" : "poi"}-${r.i}`)?.u, kind: r.k === "beach" ? "beach" : "sight" });
  }
  return out;
}

/** Grouped by area in the island's usual order, each area ordered nearest-next, with rough drive times between stops. */
export function tripPlan(stops: TripStop[]): TripArea[] {
  const order = DESTINATIONS.map((d) => d.id as DestId);
  const groups = new Map<string, TripStop[]>();
  for (const s of stops) { const k = s.dest ?? "other"; groups.set(k, [...(groups.get(k) ?? []), s]); }
  const keys = [...groups.keys()].sort((a, b) => (order.indexOf(a as DestId) + 1 || 99) - (order.indexOf(b as DestId) + 1 || 99));
  return keys.map((k) => {
    const left = [...groups.get(k)!];
    const seq: TripStop[] = [];
    // start with a place to stay if there is one, otherwise the first saved
    let cur = left.splice(Math.max(0, left.findIndex((s) => s.kind === "stay")), 1)[0];
    seq.push(cur);
    while (left.length) {
      let best = 0;
      if (cur.ll) {
        let bd = Infinity;
        left.forEach((s, i) => { const d = s.ll ? km(cur.ll!, s.ll) : Infinity; if (d < bd) { bd = d; best = i; } });
      }
      cur = left.splice(best, 1)[0];
      seq.push(cur);
    }
    const withLegs = seq.map((s, i) => {
      const prev = seq[i - 1];
      return prev?.ll && s.ll ? { ...s, leg: { from: prev.n, min: driveMinutes(km(prev.ll, s.ll)) } } : s;
    });
    return { dest: k === "other" ? undefined : (k as DestId), name: k === "other" ? "Around the island" : getDest(k)?.name ?? k, stops: withLegs };
  });
}
