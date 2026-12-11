"""Build a film's map data from the coast.yml extract (coastline branch, coast.json) and official bus stops.
Usage: python3 scripts/build_route.py <coast.json> <stops.json> <out.json>
stops.json: {"612": [[pos, id, name, [lat, lng]], ...], ...} in stop order (from data/bus_times.json.gz + bus.json).
Each bus line is the shortest road path through its stops in order, so it follows the real streets."""
import json, sys, math, heapq, collections
coast = json.load(open(sys.argv[1])); stops = json.load(open(sys.argv[2]))
def d(a, b):
    x = math.radians(b[1] - a[1]) * math.cos(math.radians((a[0] + b[0]) / 2)); y = math.radians(b[0] - a[0])
    return 6371 * math.hypot(x, y)
G = collections.defaultdict(list); P = {}
for w in coast["roads"]:
    pts = w["p"]
    for (x1, y1, n1), (x2, y2, n2) in zip(pts, pts[1:]):
        P[n1] = (y1, x1); P[n2] = (y2, x2); L = d(P[n1], P[n2])
        slow = {"motorway": 1, "trunk": 1, "primary": 1.05, "secondary": 1.15, "tertiary": 1.3}.get(w["h"], 1.6)
        G[n1].append((n2, L, L * slow))
        if not w.get("ow"): G[n2].append((n1, L, L * slow))
nodes = list(P.items())
def snap(ll): return min(nodes, key=lambda kv: d(kv[1], ll))[0]
def path(a, b):
    dist = {a: 0}; prev = {}; q = [(0, a)]
    while q:
        c, u = heapq.heappop(q)
        if u == b: break
        if c > dist.get(u, 1e9): continue
        for v, L, cost in G[u]:
            nc = c + cost
            if nc < dist.get(v, 1e9): dist[v] = nc; prev[v] = u; heapq.heappush(q, (nc, v))
    if b not in prev and a != b: return None
    out = [b]
    while out[-1] != a: out.append(prev[out[-1]])
    return out[::-1]
def line(lls):
    ns = [snap(x) for x in lls]; out = [ns[0]]
    for a, b in zip(ns, ns[1:]):
        p = path(a, b)
        if p is None: print("no path", a, b, file=sys.stderr); out.append(b)
        else: out += p[1:]
    pts = [P[n] for n in out]
    return [[round(a, 5), round(b, 5)] for a, b in pts], round(sum(d(a, b) for a, b in zip(pts, pts[1:])), 1)
res = {"coast": [[[round(y, 5), round(x, 5)] for x, y in ring] for ring in coast["coast"]], "roads": collections.defaultdict(list), "route": {}, "km": {}, "stops": {}}
for w in coast["roads"]:
    res["roads"][w["h"]].append([[round(y, 5), round(x, 5)] for x, y, _ in w["p"]])
for r, l in stops.items():
    res["route"][r], res["km"][r] = line([s[3] for s in l]); res["stops"][r] = [[s[2], s[3]] for s in l]
for name, a, b in json.loads(sys.argv[4]) if len(sys.argv) > 4 else []:
    res["route"][name], res["km"][name] = line([a, b])
json.dump(res, open(sys.argv[3], "w"), separators=(",", ":"))
print({k: len(v) for k, v in res["roads"].items()}, res["km"])
