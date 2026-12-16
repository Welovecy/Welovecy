"""Walking routes along mapped paths, worked out once at build time. Usage: python routes.py <region.osm.pbf> <meta.json> <wlc.json>
Adds to each hotel's nearest places the route along OpenStreetMap footpaths, pavements and streets: metres, minutes at 80 m a minute,
whether it uses steps, and the line itself. Where no mapped route joins two places, the distance estimate stays and nothing is drawn.
Needs pyosmium (the bake's own environment has it)."""
import sys, json, math, heapq, osmium
pbf, meta_p, wlc_p = sys.argv[1:4]
m = json.load(open(meta_p)); lat0, lon0, mLat, mLon = m["lat0"], m["lon0"], m["mLat"], m["mLon"]
x0, n0 = m["gx0"], m["gn0"]; x1, n1 = x0 + m["cell"] * (m["gw"] - 1), n0 + m["cell"] * (m["gh"] - 1)
WALK = {"footway", "path", "pedestrian", "steps", "living_street", "residential", "service", "unclassified", "tertiary", "secondary", "primary", "track", "cycleway", "tertiary_link", "secondary_link", "primary_link", "road", "corridor"}
pos, adj = {}, {}
class H(osmium.SimpleHandler):
    def way(self, w):
        t = w.tags; hw = t.get("highway")
        if hw not in WALK or t.get("foot") in ("no", "private") or t.get("access") in ("no", "private") and t.get("foot") not in ("yes", "designated", "permissive"): return
        if t.get("area") == "yes": return
        pts = []
        for nd in w.nodes:
            if not nd.location.valid(): continue
            x, n = (nd.location.lon - lon0) * mLon, (nd.location.lat - lat0) * mLat
            if not (x0 - 300 < x < x1 + 300 and n0 - 300 < n < n1 + 300): pts.append(None); continue
            pos[nd.ref] = (x, n); pts.append(nd.ref)
        st = 1 if hw == "steps" else 0
        for a, b in zip(pts, pts[1:]):
            if a is None or b is None or a == b: continue
            d = math.dist(pos[a], pos[b]); adj.setdefault(a, []).append((b, d, st)); adj.setdefault(b, []).append((a, d, st))
H().apply_file(pbf, locations=True)
print("graph", len(pos), "nodes")
# a coarse grid to find the nearest path node to a place
G = {}
for k, (x, n) in pos.items():
    if k in adj: G.setdefault((int(x // 80), int(n // 80)), []).append(k)
def snap(x, n, lim):
    best, bd = None, lim; cx, cn = int(x // 80), int(n // 80); r = int(lim // 80) + 1
    for i in range(cx - r, cx + r + 1):
        for j in range(cn - r, cn + r + 1):
            for k in G.get((i, j), ()):
                d = math.dist((x, n), pos[k])
                if d < bd: best, bd = k, d
    return best, bd
def dijkstra(src, cut):
    D, P, S, pq = {src: 0.0}, {}, {src: 0}, [(0.0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > D.get(u, 1e18) or d > cut: continue
        for v, w, st in adj.get(u, ()):
            nd = d + w
            if nd < D.get(v, 1e18): D[v] = nd; P[v] = u; S[v] = S[u] + st; heapq.heappush(pq, (nd, v))
    return D, P, S
def simplify(pts, tol=4.0):
    if len(pts) < 3: return pts
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        a, b, c = out[-1], pts[i], pts[i + 1]; ab = math.dist(a, c)
        off = abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / ab if ab else math.dist(a, b)
        if off > tol or math.dist(a, b) > 120: out.append(b)
    out.append(pts[-1]); return out
d = json.load(open(wlc_p)); KINDS = ["beach", "stop", "pharmacy", "market"]
spots = {k: [(s[0], s[2], -s[3]) for s in d[k]] for k in KINDS}
snapped = {k: {i: snap(x, n, 260 if k == "beach" else 160) for i, x, n in v} for k, v in spots.items()}
done = miss = 0
for h in d["hotels"]:
    hx, hn = h[2], -h[3]; src, off = snap(hx, hn, 180); near = h[6]
    if src is None: miss += 1; continue
    D, P, S = dijkstra(src, 3200)
    for k in KINDS:
        cand = sorted(spots[k], key=lambda s: math.hypot(s[1] - hx, s[2] - hn))[:4]; best = None
        for i, x, n in cand:
            node, o2 = snapped[k][i]
            if node is None or node not in D: continue
            tot = D[node] + off + o2
            if best is None or tot < best[1]: best = (i, tot, node)
        if not best: continue
        i, tot, node = best; line = [pos[node]]
        while node != src: node = P[node]; line.append(pos[node])
        line.reverse(); line = [(hx, hn)] + line + [next((x, n) for j, x, n in spots[k] if j == i)]
        flat = [v for x, n in simplify(line) for v in (round(x), round(-n))]
        near[k] = [i, max(1, round(tot / 80)), round(tot), {"r": flat, "st": int(S[best[2]] > 0)}]; done += 1
d["v"] = 2; d["routes"] = "OpenStreetMap paths, " + m.get("built", "")
json.dump(d, open(wlc_p, "w"), ensure_ascii=False, separators=(",", ":"))
print("routes", done, "hotels with no path nearby", miss)
