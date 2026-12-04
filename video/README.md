# Video kit (Stumped and friends)

Remotion 4 project. Lives on the `video` branch only, so it costs no Vercel builds.

- `src/kit/`: brand colours and motion tokens (from globals.css), fonts (Inter, Inter Tight, OFL), coastline (src/lib/island.ts, OSM), cast (original, drawn in code), captions, end card.
- `src/episodes/<id>.json`: every on-screen line with its source. `<id>.tsx`: the animation.
- `public/capture/`: dated captures of real pages at phone width (390 CSS px, 3x).
- `src/data/bus_day.json`: one service day of scheduled stop calls from bus_times.json.gz.
- Render: `node render.mjs <composition ids>` (or `--stills=frames`). Output in `out/`.

Pilots (4 Dec 2026): s01 "Sunday, 20:40" (9:16, 4:5) and i01 "The island at rush hour" (9:16, 16:9).
