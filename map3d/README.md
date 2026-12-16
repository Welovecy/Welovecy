# Protaras in 3D (research branch, nothing here is deployed)

Engine: Living Boston (MIT), https://github.com/RealMithrandir/living-boston, at the commit in `engine_commit.txt`.
The credit "Built on Living Boston" and the OpenStreetMap and Overture attribution stay on the page.

- `.github/workflows/map3d.yml` bakes the area from OpenStreetMap, Overture and open elevation tiles and saves `city/` (the tiles) here.
- `overlay/build_layer.py <repo> <city/meta.json> <out>` writes `wlc.json`: hotels, beaches, bus stops, pharmacies and supermarkets
  from the guide's own records (listing ids kept), with nearest-place walk estimates (distance x 1.3 at 80 m a minute).
- `overlay/wlc.ts` and `overlay/wlc.css` are our layer: copy both into the engine's `web/src/`, add `import './wlc.ts';` to the end of
  `web/src/main.ts`, put `city.json` in `cities/protaras/`, then `CITY=protaras npm run build`.
- The built page runs as plain files (no engine server). Tiles are stored gzipped and must be served with `Content-Encoding: gzip`.

Not done yet: a real boundary line (today only the guide's coarse rule, and the box tops out at 35.0665 N), walking routes along real paths,
heights from survey data, tests on real phones. The engine's aircraft, ship and weather feeds are not used and must stay off: they are
not licensed for a commercial site.
