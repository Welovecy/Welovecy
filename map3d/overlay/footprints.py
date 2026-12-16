"""The building each hotel stands in, so a chosen hotel can light up as a building and not just carry a label.
Usage: python footprints.py <area.osm.pbf> <meta.json> <wlc.json>. For each hotel: the mapped building outline that contains its pin, or
the nearest one within 45 m. Outlines are OpenStreetMap's; where none is mapped near the pin the hotel gets none and keeps its pin only."""
import sys, json, math, osmium
pbf, meta_p, wlc_p = sys.argv[1:4]
m = json.load(open(meta_p)); lat0, lon0, mLat, mLon = m["lat0"], m["lon0"], m["mLat"], m["mLon"]
polys = []
class H(osmium.SimpleHandler):
    def way(self, w):
        if not w.tags.get("building") or not w.is_closed(): return
        pts = [((n.location.lon - lon0) * mLon, -(n.location.lat - lat0) * mLat) for n in w.nodes if n.location.valid()]
        if len(pts) >= 4: xs = [p[0] for p in pts]; zs = [p[1] for p in pts]; polys.append((min(xs), min(zs), max(xs), max(zs), pts))
H().apply_file(pbf, locations=True)
def inside(x, z, pts):
    c = False
    for (x1, z1), (x2, z2) in zip(pts, pts[1:]):
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: c = not c
    return c
def dist(x, z, pts): return min(math.hypot(x - (a[0] + b[0]) / 2, z - (a[1] + b[1]) / 2) for a, b in zip(pts, pts[1:]))
d = json.load(open(wlc_p)); got = 0
for h in d["hotels"]:
    x, z = h[2], h[3]; best = None
    for x0, z0, x1, z1, pts in polys:
        if x0 - 45 > x or x1 + 45 < x or z0 - 45 > z or z1 + 45 < z: continue
        dd = 0 if inside(x, z, pts) else dist(x, z, pts)
        if dd <= 45 and (best is None or dd < best[0]): best = (dd, pts)
    fp = [v for p in best[1] for v in (round(p[0], 1), round(p[1], 1))] if best else None
    if len(h) > 7: h[7] = fp
    else: h.append(fp)
    got += fp is not None
json.dump(d, open(wlc_p, "w"), ensure_ascii=False, separators=(",", ":"))
print("hotels with a mapped building", got, "of", len(d["hotels"]))
