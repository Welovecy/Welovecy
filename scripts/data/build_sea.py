"""How far each place to stay is from the shore, for the "By the sea" line on hotel pages.
Usage: build_sea.py <coast_all.json>   (the shoreline extract made by coast.yml on the coast-all branch, saved to the coastline-all branch)
Only stays with an exact pin within MAX metres of the mapped coastline are kept. Straight-line, rounded to 10 m: an estimate.
It says nothing about a beach or a way down to the water."""
import json, math, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
MAX = 150
K = 111320; CL = math.cos(math.radians(34.9))
segs = []
for line in json.load(open(sys.argv[1]))["coast"]:
    for (x1, y1), (x2, y2) in zip(line, line[1:]):
        segs.append((x1 * K * CL, y1 * K, x2 * K * CL, y2 * K))
def sea(lat, lng):
    px, py = lng * K * CL, lat * K; best = 1e9
    for ax, ay, bx, by in segs:
        if abs(ax - px) > 2000 and abs(bx - px) > 2000: continue
        dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy or 1e-9
        t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
        best = min(best, math.hypot(ax + t * dx - px, ay + t * dy - py))
    return best
out = {}
for f in ("businesses.json", "extra_businesses.json"):
    for b in json.load(open(ROOT / "data" / f)):
        if b.get("g") in ("hotel", "apart") and b.get("ll") and not b.get("pr"):
            m = sea(*b["ll"])
            if m <= MAX: out[b["i"]] = max(20, int(round(m / 10) * 10))
json.dump({"note": "Metres from a place to stay to the mapped shoreline (OpenStreetMap coastline), straight line, rounded to 10. Built by scripts/data/build_sea.py; only exact pins within 150 m.", "on": "2026-12-17", "m": dict(sorted(out.items()))}, open(ROOT / "data/sea.json", "w"), indent=0)
print(len(out), "stays by the sea")
