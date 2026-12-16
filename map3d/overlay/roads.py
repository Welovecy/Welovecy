"""Pavements and crossings beside the roads, for our detail layer. Usage: python roads.py <area.osm.pbf> <meta.json> <out roads.json>
A pavement is drawn only where OpenStreetMap records one on that side of that road (sidewalk=both/left/right or sidewalk:left/right/both=yes).
A striped crossing is drawn only where a crossing is mapped as marked, zebra, uncontrolled or signalled. Road width comes from the mapped
width or lane count where present; otherwise a typical width for that class of road, which is an estimate.
Walls, fences and hedges are drawn where mapped; their height is the mapped height or a typical one (an estimate)."""
import sys, json, math, osmium, collections
pbf, meta_p, out = sys.argv[1:4]
m = json.load(open(meta_p)); lat0, lon0, mLat, mLon = m["lat0"], m["lon0"], m["mLat"], m["mLon"]
x0, n0 = m["gx0"], m["gn0"]; x1, n1 = x0 + m["cell"] * (m["gw"] - 1), n0 + m["cell"] * (m["gh"] - 1)
HALF = {"motorway": 5.5, "trunk": 4.6, "primary": 3.8, "secondary": 3.6, "tertiary": 3.3, "unclassified": 2.9, "residential": 2.9, "living_street": 2.6, "service": 2.0}
def num(v):
    try: return float(str(v).split()[0].replace(",", "."))
    except Exception: return None
cross, side, bars, ways_of, stats = {}, [], [], collections.defaultdict(list), collections.Counter()
MARKED = {"marked", "zebra", "uncontrolled", "traffic_signals"}
class H(osmium.SimpleHandler):
    def node(self, n):
        t = n.tags
        if t.get("highway") == "crossing" and (t.get("crossing") in MARKED or t.get("crossing:markings") in ("zebra", "yes", "lines", "dashes")): cross[n.id] = ((n.location.lon - lon0) * mLon, -(n.location.lat - lat0) * mLat)
    def way(self, w):
        t = w.tags; hw = (t.get("highway") or "").replace("_link", "")
        if t.get("barrier") in ("wall", "fence", "hedge", "retaining_wall") and not w.is_closed() or t.get("barrier") in ("wall", "hedge") :
            line = []
            for nd in w.nodes:
                if nd.location.valid():
                    x, z = (nd.location.lon - lon0) * mLon, -(nd.location.lat - lat0) * mLat
                    if x0 < x < x1 and -n1 < z < -n0: line += [round(x, 1), round(z, 1)]
            if len(line) >= 4: bars.append([{"wall": 0, "retaining_wall": 0, "fence": 1, "hedge": 2}[t["barrier"]], num(t.get("height")), line]); stats[t["barrier"]] += 1
            return
        if hw not in HALF or t.get("tunnel") == "yes": return
        pts = [((nd.location.lon - lon0) * mLon, -(nd.location.lat - lat0) * mLat, nd.ref) for nd in w.nodes if nd.location.valid()]
        pts = [p for p in pts if x0 < p[0] < x1 and -n1 < p[1] < -n0]
        if len(pts) < 2: return
        half = (num(t.get("width")) or 0) / 2 or ((num(t.get("lanes")) or 0) * 1.6 if num(t.get("lanes")) else 0) or HALF[hw]; half = min(9, max(1.6, half))
        for i, p in enumerate(pts):
            if p[2] in cross: a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; ways_of[p[2]].append((math.atan2(b[0] - a[0], b[1] - a[1]), half))
        sw = t.get("sidewalk", ""); L = sw in ("both", "left") or t.get("sidewalk:left") == "yes" or t.get("sidewalk:both") == "yes"; R = sw in ("both", "right") or t.get("sidewalk:right") == "yes" or t.get("sidewalk:both") == "yes"
        for on, sgn in ((L, 1), (R, -1)):
            if not on: continue
            line = []
            for i, p in enumerate(pts):
                a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; dl = math.hypot(dx, dz) or 1
                # left of travel: rotate the heading a quarter turn; z grows southward, so left is (dz, -dx)
                ox, oz = dz / dl * sgn, -dx / dl * sgn; line += [round(p[0] + ox * (half + 1.0), 1), round(p[1] + oz * (half + 1.0), 1)]
            side.append(line); stats["pavement sides"] += 1
H().apply_file(pbf, locations=True)
zebra = [[round(cross[k][0], 1), round(cross[k][1], 1), round(v[0][0], 3), round(v[0][1], 1)] for k, v in ways_of.items()]
json.dump({"v": 1, "pavements": side, "crossings": zebra, "barriers": bars}, open(out, "w"), separators=(",", ":"))
print(dict(stats), "striped crossings", len(zebra), "of", len(cross), "mapped as marked")
