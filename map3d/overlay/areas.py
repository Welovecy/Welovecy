"""Built-up areas for a scene, so street lamps and area names cover every town in it and not only a circle round the centre.
Usage: CITY=<id> PYTHONPATH=tools/bake python areas.py <.geo/<id>> <cities/<id>/areas.geojson>
From open data only: Overture building outlines (where buildings stand close together) and OpenStreetMap place names.
An area is a cluster of buildings; it is named after the nearest mapped town, village or suburb. The outlines are generalised
(a 70 m margin, simplified to 20 m): they say "built up here", they are not boundaries of any community or municipality."""
import sys, json, pickle, numpy as np, shapely
from shapely.ops import unary_union
from geo import to_local, fwd, inv as geo_inv, W, S, E, N
G, OUT = sys.argv[1], sys.argv[2]
NAMES = {'Peyia': 'Pegeia', 'Agia Napa': 'Ayia Napa', 'Pafos': 'Paphos', 'Yeroskipou': 'Geroskipou', 'Kato Pafos': 'Kato Paphos', 'Agia Thekla': 'Ayia Thekla', 'Derynia': 'Deryneia', 'Coral Bay': 'Coral Bay'}
KEEP = {'Coral Bay', 'Sea Caves'}  # small places visitors know by name
L = pickle.load(open(f'{G}/osm/layers.pkl', 'rb'))
import pyarrow.parquet as pq
t = pq.read_table(f'{G}/overture/building_overture.parquet', columns=['wkb']).column(0).to_pylist()
geoms = [g for g in shapely.from_wkb(t) if g is not None and not g.is_empty]
loc = to_local(shapely.GeometryCollection(geoms)); cents = shapely.centroid(np.array(loc.geoms))
# density: buildings whose 70 m surroundings meet make one cluster
blob = unary_union(shapely.buffer(cents, 70, quad_segs=3)).buffer(-25).buffer(10)
parts = [p for p in (blob.geoms if hasattr(blob, 'geoms') else [blob]) if p.area > 60000]
places = [(x, y, k, NAMES.get(n, n)) for x, y, k, n, _ in L['place'] if k in ('city', 'town', 'village', 'suburb') or NAMES.get(n, n) in KEEP]
pts = shapely.MultiPoint([(x, y) for x, y, _, _ in places]); x0, y0 = fwd(W, S); x1, y1 = fwd(E, N); frame = shapely.box(float(x0) - 3000, float(y0) - 3000, float(x1) + 3000, float(y1) + 3000)
cells = list(shapely.voronoi_polygons(pts, extend_to=frame).geoms) if len(places) > 1 else [frame]
def name_of(c):
    for x, y, k, n in places:
        if c.contains(shapely.Point(x, y)): return n
    return '?'
inv = lambda c: np.column_stack(geo_inv(c[:, 0], c[:, 1]))
built = unary_union(parts); feats = []
for c in cells:
    g = shapely.intersection(built, c).simplify(20)
    if g.is_empty: continue
    big = [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > 60000]
    if not big: continue
    g = shapely.MultiPolygon(big) if len(big) > 1 else big[0]
    feats.append({'type': 'Feature', 'properties': {'name': name_of(c), 'ha': round(g.area / 1e4)}, 'geometry': shapely.geometry.mapping(shapely.transform(g, inv))})
json.dump({'type': 'FeatureCollection', 'features': feats}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(geoms), 'buildings', len(feats), 'areas', [(f['properties']['name'], f['properties']['ha']) for f in feats])
