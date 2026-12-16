"""Paths, pavements and what stands along them, for our detail layer. Usage: python paths.py <area.osm.pbf> <meta.json> <out paths.json>
Reads what OpenStreetMap records and nothing else: the surface, width, lighting and kind of every footway, path, cycleway, pedestrian
street, crossing and flight of steps, plus benches, beach showers, toilets and drinking water. Nothing is invented: a path with no
surface tag is drawn as 'unknown', a width only where one is mapped. Coordinates are metres east (x) and south (z) of the centre."""
import sys, json, osmium, collections
pbf, meta_p, out = sys.argv[1:4]
m = json.load(open(meta_p)); lat0, lon0, mLat, mLon = m["lat0"], m["lon0"], m["mLat"], m["mLon"]
x0, n0 = m["gx0"], m["gn0"]; x1, n1 = x0 + m["cell"] * (m["gw"] - 1), n0 + m["cell"] * (m["gh"] - 1)
SURF = {"wood": "wood", "paving_stones": "paving", "sett": "paving", "cobblestone": "paving", "concrete": "concrete", "concrete:plates": "concrete", "paved": "concrete", "asphalt": "asphalt",
        "compacted": "gravel", "fine_gravel": "gravel", "gravel": "gravel", "pebblestone": "gravel", "ground": "earth", "dirt": "earth", "earth": "earth", "sand": "sand", "grass": "earth", "unpaved": "earth", "rock": "earth"}
KIND = {"footway", "path", "pedestrian", "cycleway", "steps"}
ways, pts, stats = [], [], collections.Counter()
def num(v):
    try: return float(str(v).split()[0].replace(",", "."))
    except Exception: return None
class H(osmium.SimpleHandler):
    def node(self, n):
        t = n.tags; k = None
        if t.get("amenity") in ("bench", "shower", "toilets", "drinking_water"): k = t["amenity"]
        if not k: return
        x, nn = (n.location.lon - lon0) * mLon, (n.location.lat - lat0) * mLat
        if x0 < x < x1 and n0 < nn < n1: pts.append([k, round(x, 1), round(-nn, 1)]); stats[k] += 1
    def way(self, w):
        t = w.tags; hw = t.get("highway")
        if hw not in KIND or t.get("area") == "yes" or t.get("tunnel") in ("yes", "building_passage") or t.get("indoor") == "yes": return
        line = []
        for nd in w.nodes:
            if not nd.location.valid(): continue
            x, nn = (nd.location.lon - lon0) * mLon, (nd.location.lat - lat0) * mLat
            if x0 < x < x1 and n0 < nn < n1: line += [round(x, 1), round(-nn, 1)]
            elif len(line) >= 4: break
        if len(line) < 4: return
        kind = "steps" if hw == "steps" else "crossing" if t.get("footway") == "crossing" else "cycle" if hw == "cycleway" else "walk"
        s = SURF.get(t.get("surface", ""), "unknown"); wd = num(t.get("width"))
        ways.append([kind, s, wd, 1 if t.get("lit") == "yes" else 0, line]); stats[kind + ":" + s] += 1
H().apply_file(pbf, locations=True)
json.dump({"v": 1, "built": m.get("built", ""), "ways": ways, "points": pts}, open(out, "w"), separators=(",", ":"))
print(dict(stats.most_common(30)), "ways", len(ways), "points", len(pts))
