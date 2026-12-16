"""Our own layer for the 3D map: hotels, beaches, bus stops, pharmacies and supermarkets from the guide's records,
in metres east and north of the scene's centre. Usage: python3 build_layer.py <welovecy repo> <city meta.json> <out wlc.json>
Walks are estimates from distance (straight line x 1.3 at 80 m a minute), the same rule the guide uses."""
import json, math, sys
repo, meta_p, out = sys.argv[1:4]
m = json.load(open(meta_p)); lat0, lon0, mLat, mLon = m["lat0"], m["lon0"], m["mLat"], m["mLon"]
gx0, gn0, cell, gw, gh = m["gx0"], m["gn0"], m["cell"], m["gw"], m["gh"]
x1, n1 = gx0 + cell * (gw - 1), gn0 + cell * (gh - 1)
def xy(ll): return round((ll[1] - lon0) * mLon), round((ll[0] - lat0) * mLat)
def inside(ll):
    x, n = xy(ll); return gx0 + 150 < x < x1 - 150 and gn0 + 150 < n < n1 - 150
def in_republic(ll):  # same rule as tests/data.test.ts
    lat, lon = ll
    return not (lon >= 33.95 and lat > 35.1)
def ll_of(v): return json.loads(v) if isinstance(v, str) else v
biz = json.load(open(f"{repo}/data/businesses.json")); pois = json.load(open(f"{repo}/data/pois.json")); bus = json.load(open(f"{repo}/data/bus.json"))
def pick(rows, ok):
    o = []
    for r in rows:
        ll = ll_of(r.get("ll"))
        if not ll or not ok(r) or not inside(ll) or not in_republic(ll): continue
        x, n = xy(ll); o.append({"i": r["i"], "n": r["n"], "x": x, "n_": n})
    return o
cls = {b["i"]: (b.get("l") or ("Hotel" if b.get("g") == "hotel" else "Apartments")) for b in biz}  # the licence class as the official register writes it
hotels = [dict(h, k=cls[h["i"]]) for h in pick([b for b in biz if b.get("g") in ("hotel", "apart") and b.get("pr") != "area"], lambda r: True)]
tw = {b["i"]: b.get("tw") for b in biz}
for h in hotels: h["tw"] = tw.get(h["i"]) or ""
sets = {"beach": pick(pois, lambda r: r.get("k") == "beach"), "stop": pick(bus["stops"], lambda r: True),
        "pharmacy": pick(pois, lambda r: r.get("k") == "pharmacy" and r.get("pr") != "area"), "market": pick(pois, lambda r: r.get("k") == "market" and r.get("pr") != "area")}
def near(h, rows):
    best = min(rows, key=lambda r: math.hypot(r["x"] - h["x"], r["n_"] - h["n_"]), default=None)
    if not best: return None
    d = math.hypot(best["x"] - h["x"], best["n_"] - h["n_"]) * 1.3
    return [best["i"], max(1, round(d / 80)), round(d)]
for h in hotels: h["near"] = {k: near(h, v) for k, v in sets.items()}
pack = lambda rows, extra=(): [[r["i"], r["n"], r["x"], -r["n_"], *[r[e] for e in extra]] for r in rows]
KIND = {"eat": "Restaurant", "cafe": "Café", "night": "Bar"}
food = [dict(r, k=KIND[b["g"]]) for b in biz if b.get("g") in KIND and b.get("pr") not in ("area", "approx") for r in pick([b], lambda r: True)]
json.dump({"v": 1, "hotels": pack(hotels, ("k", "tw", "near")), "food": pack(food, ("k",)), **{k: pack(v) for k, v in sets.items()}}, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print({"hotels": len(hotels), "food": len(food), **{k: len(v) for k, v in sets.items()}})
