"""Illustrative planting for the 3D scene. Usage: python plants.py <area.osm.pbf> <meta.json> <out plants.json>
NOT surveyed. OpenStreetMap records almost no individual trees here, so palms and shrubs are placed by rule where a visitor would
expect them, and the scene says so on screen: palms along seafront paths (within 90 m of the coast, on the inland side of the path),
palms beside mapped swimming pools, and low flowering shrubs between the seafront palms. Never inside a building, on a road, on a
beach or in the sea. Positions are stable from run to run (seeded by the map ids)."""
import sys, json, math, random, osmium
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree
pbf, meta_p, out = sys.argv[1:4]
m = json.load(open(meta_p)); lat0, lon0, mLat, mLon = m["lat0"], m["lon0"], m["mLat"], m["mLon"]
x0, n0 = m["gx0"], m["gn0"]; x1, n1 = x0 + m["cell"] * (m["gw"] - 1), n0 + m["cell"] * (m["gh"] - 1)
coast, paths, roads, solid, pools = [], [], [], [], []
class H(osmium.SimpleHandler):
    def way(self, w):
        t = w.tags; pts = [((nd.location.lon - lon0) * mLon, -(nd.location.lat - lat0) * mLat) for nd in w.nodes if nd.location.valid()]
        if len(pts) < 2: return
        if t.get("natural") == "coastline": coast.append(LineString(pts))
        hw = t.get("highway")
        made = t.get("surface") in ("wood", "paving_stones", "concrete", "asphalt", "paved", "sett", "concrete:plates") or t.get("lit") == "yes"  # a built promenade, never a nature trail
        if hw in ("footway", "path", "pedestrian", "cycleway") and t.get("footway") != "crossing" and made: paths.append((w.id, LineString(pts)))
        elif hw in ("motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "service", "living_street"): roads.append(LineString(pts).buffer(4.2))
        closed = len(pts) >= 4 and pts[0] == pts[-1]
        if closed and (t.get("building") or t.get("natural") in ("beach", "water", "bare_rock") or t.get("leisure") in ("pitch", "playground") or t.get("amenity") == "parking"):
            try: solid.append(Polygon(pts).buffer(1.6))
            except Exception: pass
        if closed and t.get("leisure") == "swimming_pool":
            try: pools.append((w.id, Polygon(pts)))
            except Exception: pass
H().apply_file(pbf, locations=True)
ctree, btree = STRtree(coast), STRtree(solid + roads); block = solid + roads
def coast_d(p): return coast[ctree.nearest(p)].distance(p)
def free(p): return x0 + 30 < p.x < x1 - 30 and -n1 + 30 < p.y < -n0 - 30 and not any(block[i].contains(p) for i in btree.query(p))
P, taken = [], []
def put(p, kind, rnd, gap):
    if not free(p) or any((p.x - q[0]) ** 2 + (p.y - q[1]) ** 2 < gap * gap for q in taken[-400:]): return False
    taken.append((p.x, p.y)); P.append([round(p.x, 1), round(p.y, 1), kind, round(rnd.random(), 3)]); return True
n = {"seafront palms": 0, "pool palms": 0, "shrubs": 0}
for wid, line in paths:
    if line.length < 25 or coast_d(line.interpolate(0.5, normalized=True)) > 90: continue
    rnd = random.Random(wid); d = rnd.uniform(4, 12)
    while d < line.length - 3:
        a, b = line.interpolate(d), line.interpolate(min(line.length, d + 1)); dx, dy = b.x - a.x, b.y - a.y; L = math.hypot(dx, dy) or 1
        for s in (1, -1):
            q = Point(a.x + (-dy / L) * s * 2.6, a.y + (dx / L) * s * 2.6)
            if coast_d(q) > coast_d(a) and coast_d(q) > 9:
                if put(q, 0, rnd, 7): n["seafront palms"] += 1
                mid = line.interpolate(d + 7); q2 = Point(mid.x + (-dy / L) * s * 2.3, mid.y + (dx / L) * s * 2.3)
                if coast_d(q2) > 9 and put(q2, 1 if rnd.random() < .6 else 2, rnd, 3): n["shrubs"] += 1
                break
        d += rnd.uniform(13, 19)
for wid, poly in pools:
    if poly.area < 25 or poly.area > 2500: continue
    rnd = random.Random(wid); ring = poly.buffer(4.5).exterior; k = 2 if poly.area < 150 else 4
    for i in range(k):
        if put(ring.interpolate((i + rnd.random() * .6) / k, normalized=True), 0, rnd, 6): n["pool palms"] += 1
json.dump({"v": 1, "note": "illustrative planting, not surveyed", "plants": P}, open(out, "w"), separators=(",", ":"))
print(n, "total", len(P))
