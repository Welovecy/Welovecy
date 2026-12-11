"""Draw a film's base map once (land, sea, shoreline, streets) as one image the film then moves a camera over.
Usage: python3 scripts/base_map.py <coast.json> <out.jpg>   Plane: BOX and S below; the film uses the same numbers."""
import json, sys, math
import numpy as np, cv2, cairocffi as cairo
BOX = (32.335, 34.685, 32.555, 34.895)  # west, south, east, north
S = 16000.0; KX = S * math.cos(math.radians(34.79))
W = int((BOX[2] - BOX[0]) * KX); H = int((BOX[3] - BOX[1]) * S)
def uv(lng, lat): return ((lng - BOX[0]) * KX, (BOX[3] - lat) * S)
c = json.load(open(sys.argv[1]))
# land = everything the sea cannot reach from the south-west corner
m = np.zeros((H, W), np.uint8)
for ring in c["coast"]:
    pts = np.array([uv(x, y) for x, y in ring], np.float32).round().astype(np.int32)
    cv2.polylines(m, [pts], False, 255, 3)
ff = m.copy(); mask = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(ff, mask, (5, H - 5), 128)
land = (ff != 128).astype(np.uint8) * 255
land = cv2.morphologyEx(land, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
print("land share", round(float(land.mean()) / 255, 3), W, H)
# sea: deep to pale toward the shore
dist = cv2.distanceTransform(255 - land, cv2.DIST_L2, 5)
t = np.clip(dist / 520.0, 0, 1)[..., None]
shallow = np.array([246, 236, 214], np.float32); mid = np.array([232, 208, 168], np.float32); deep = np.array([205, 170, 118], np.float32)  # BGR
sea = np.where(t < 0.25, shallow + (mid - shallow) * (t / 0.25), mid + (deep - mid) * ((t - 0.25) / 0.75))
# faint contour bands in the water, like a chart
bands = (np.sin(dist / 26.0) * 0.5 + 0.5)[..., None] * np.clip(1 - dist / 300.0, 0, 1)[..., None]
sea = sea + bands * 7
img = sea.astype(np.uint8)
# the land throws a soft shadow down and to the right, so it sits above the water
sh = cv2.GaussianBlur(cv2.warpAffine(land, np.float32([[1, 0, 10], [0, 1, 16]]), (W, H)), (0, 0), 14)
img = (img.astype(np.float32) * (1 - (sh[..., None] / 255.0) * 0.38)).astype(np.uint8)
# a darker lip under the land: the cut edge of a raised slab
lip = cv2.warpAffine(land, np.float32([[1, 0, 0], [0, 1, 9]]), (W, H))
img[lip > 0] = (150, 178, 196)
# land: warm, a touch lighter inland, shaded gently toward the shore
dl = cv2.distanceTransform(land, cv2.DIST_L2, 5)
tl = np.clip(dl / 700.0, 0, 1)[..., None]
landc = np.array([222, 236, 243], np.float32) + (np.array([232, 243, 248], np.float32) - np.array([222, 236, 243], np.float32)) * tl
rim = np.clip(1 - dl / 10.0, 0, 1)[..., None]
landc = landc + rim * 8
img = np.where(land[..., None] > 0, landc, img).astype(np.uint8)
# streets with cairo, antialiased
bgra = np.ascontiguousarray(np.dstack([img, np.full((H, W), 255, np.uint8)]))
buf = bytearray(bgra.tobytes())
surf = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, W, H, W * 4)
cr = cairo.Context(surf); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
def ways(kinds, col, w, a=1.0):
    cr.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, a); cr.set_line_width(w)
    for r in c["roads"]:
        if r["h"] in kinds:
            p = r["p"]; cr.move_to(*uv(p[0][0], p[0][1]))
            for q in p[1:]: cr.line_to(*uv(q[0], q[1]))
    cr.stroke()
ways({"residential", "unclassified", "living_street", "service"}, (212, 199, 172), 2.3, 1.0)
ways({"tertiary", "tertiary_link"}, (255, 255, 255), 6.5); ways({"tertiary", "tertiary_link"}, (222, 210, 186), 4.0)
ways({"secondary", "secondary_link"}, (255, 255, 255), 9); ways({"secondary", "secondary_link"}, (214, 200, 172), 6)
ways({"primary", "primary_link"}, (255, 255, 255), 12); ways({"primary", "primary_link"}, (204, 188, 154), 8.5)
ways({"motorway", "trunk", "motorway_link", "trunk_link"}, (255, 255, 255), 16); ways({"motorway", "trunk", "motorway_link", "trunk_link"}, (190, 172, 134), 11.5)
surf.flush()
out = np.frombuffer(bytes(buf), np.uint8).reshape(H, W, 4)[..., :3].copy()
out = np.where(land[..., None] > 0, out, img)  # streets never spill onto the water
PAD = 1000  # the film's camera looks past the edge of the data: carry the edge colours outward, softened
big = cv2.copyMakeBorder(out, PAD, PAD, PAD, PAD, cv2.BORDER_REPLICATE)
soft = cv2.resize(cv2.GaussianBlur(cv2.resize(big, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA), (0, 0), 9), (big.shape[1], big.shape[0]), interpolation=cv2.INTER_LINEAR)
soft[PAD:PAD + H, PAD:PAD + W] = out
cv2.imwrite(sys.argv[2], soft, [cv2.IMWRITE_JPEG_QUALITY, 92])
cv2.imwrite(sys.argv[2].replace(".jpg", "-small.jpg"), cv2.resize(out, (W // 4, H // 4), interpolation=cv2.INTER_AREA))
