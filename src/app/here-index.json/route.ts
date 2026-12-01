import { BUSINESSES, PLACES, POIS, isStay, listingHref, placeForPoi, placeHref } from "@/lib/data";
import type { HereIndex } from "@/lib/here";

export const dynamic = "force-static";

/** Town names as people say them: a few records carry the Greek spelling. */
const TOWN: Record<string, string> = { "Λευκωσία": "Nicosia", "Στρόβολος": "Strovolos", "Μενεού": "Meneou", "Πάφος": "Paphos", "Άγιος Δομέτιος": "Agios Dometios", Egkomi: "Engomi" };
const town = (t?: string) => (!t || t === "Not specified" ? "" : TOWN[t] ?? t);
const r5 = (n: number) => Math.round(n * 1e5) / 1e5;
/** "Georgiou Gourounia 145" → "Georgiou Gourounia"; an address that is only the town gives nothing. */
const street = (a: string | undefined, tw: string) => {
  const s = (a ?? "").split(",")[0].replace(/\b\d+[A-Za-z]?\b/g, "").replace(/\s+/g, " ").trim();
  return !s || s === tw || /[Ͱ-Ͽ]/.test(s) ? "" : s;
};

/**
 * Everything "Where am I?" needs, worked out on the phone: town names, points that vote for a town,
 * and landmarks people recognise. Loaded only when someone taps, so the location never leaves the phone.
 */
export function GET() {
  const towns: string[] = [], ti = new Map<string, number>();
  const tIdx = (t: string) => { if (!ti.has(t)) { ti.set(t, towns.length); towns.push(t); } return ti.get(t)!; };
  const pts: number[] = [];
  const marks: HereIndex["marks"] = [];
  for (const r of POIS) {
    const t = town(r.tw);
    if (!r.ll || r.pr === "approx" || !t) continue;
    pts.push(r5(r.ll[0]), r5(r.ll[1]), tIdx(t));
    const pl = placeForPoi(r.i);
    if (r.k === "beach") marks.push([r5(r.ll[0]), r5(r.ll[1]), r.n, "b", pl ? placeHref(pl) : listingHref(r.i), tIdx(t), r.d]);
    else if (["sight", "family", "activity", "nature"].includes(r.k)) marks.push([r5(r.ll[0]), r5(r.ll[1]), r.n, "s", pl ? placeHref(pl) : listingHref(r.i), tIdx(t), r.d]);
    else if (r.k === "market" && r.ch) {
      const st = street(r.a, t);
      marks.push([r5(r.ll[0]), r5(r.ll[1]), st ? `${r.ch}, ${st}` : r.ch, "m", `${listingHref(r.i)}/around`, tIdx(t), r.d]);
    }
  }
  for (const b of BUSINESSES) {
    const t = town(b.tw);
    if (!b.ll || b.pr === "area" || !t) continue;
    pts.push(r5(b.ll[0]), r5(b.ll[1]), tIdx(t));
    if (isStay(b) && !b.pr) marks.push([r5(b.ll[0]), r5(b.ll[1]), b.n, "h", `${listingHref(b.i)}/around`, tIdx(t), b.d]);
  }
  for (const p of PLACES) {
    if (!p.ll) continue;
    marks.push([r5(p.ll[0]), r5(p.ll[1]), p.name, "p", placeHref(p.slug), -1, p.dest]);
  }
  const doc: HereIndex = { v: 1, towns, pts, marks };
  return Response.json(doc, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
