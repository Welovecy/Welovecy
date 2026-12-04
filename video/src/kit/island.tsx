import { ISLAND_PATH, ISLAND_W, toMap } from "../../../src/lib/island";
export { ISLAND_W, toMap };
/** Coastline from OpenStreetMap contributors (ODbL), the same outline the site draws. */
export const Island = ({ x, y, w, stroke, fill = "none", sw = 3, dash, offset }: { x: number; y: number; w: number; stroke: string; fill?: string; sw?: number; dash?: number; offset?: number }) => {
  const k = w / ISLAND_W;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={ISLAND_PATH} fill={fill} stroke={stroke} strokeWidth={sw / k} strokeLinejoin="round" pathLength={dash ? 1 : undefined} strokeDasharray={dash ? 1 : undefined} strokeDashoffset={offset} />
    </g>
  );
};
/** Screen point for a lat/lng on an island drawn at (x, y) with width w. */
export const pinAt = (ll: [number, number], x: number, y: number, w: number) => {
  const [px, py] = toMap(ll); const k = w / ISLAND_W; return [x + px * k, y + py * k] as const;
};
