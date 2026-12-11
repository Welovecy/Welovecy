import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Island, pinAt } from "../kit/island";
import data from "../data/paphos.json";
import beaches from "../data/paphos-beaches.json";

/** d02 look frame: the Paphos map style before the film is cut. Lines are the official stops joined along real streets. */
const W = 1080, H = 1920;
type LL = [number, number];
const R = data.roads as unknown as Record<string, LL[][]>;
const ROUTE = data.route as unknown as Record<string, LL[]>;
const STOPS = data.stops as unknown as Record<string, [string, LL][]>;
const COAST = data.coast as unknown as LL[][];
const CAMW = 14200, CENTRE: LL = [34.783, 32.437];
const [cx, cy] = pinAt(CENTRE, 0, 0, CAMW);
const OX = W / 2 - cx, OY = 1190 - cy;
const pt = (ll: LL) => pinAt(ll, OX, OY, CAMW);
const path = (pts: LL[]) => pts.map((ll, i) => { const [x, y] = pt(ll); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
const paths = (ways: LL[][]) => ways.map(path).join(" ");
export const LINE = { "612": "#E8850C", "613": "#7A4FB5", "615": "#1F6FA8" } as const;
const LAND = "#F5F0E4";
const PLACES: [string, LL, number, number, "start" | "middle" | "end"][] = [
  ["Geroskipou", [34.7625, 32.4585], 30, -26, "start"], ["Chloraka", [34.799, 32.409], 30, 10, "start"], ["Kissonerga", [34.823, 32.400], 30, 10, "start"],
];
const SEA = "#CFE6F2";
const Tag = ({ ll, name, sub, col, dx = 0, dy = 0, anchor = "start", halo = LAND }: { ll: LL; name: string; sub?: string; col: string; dx?: number; dy?: number; anchor?: "start" | "end" | "middle"; halo?: string }) => {
  const [x, y] = pt(ll);
  return (
    <g>
      <circle cx={x} cy={y} r={17} fill="#fff" stroke={col} strokeWidth={7} />
      <text x={x + dx} y={y + dy} textAnchor={anchor} fontFamily={FONT.display} fontWeight={800} fontSize={44} fill={C.ink} stroke={halo} strokeWidth={11} paintOrder="stroke" letterSpacing={-1}>{name}</text>
      {sub ? <text x={x + dx} y={y + dy + 38} textAnchor={anchor} fontFamily={FONT.body} fontWeight={600} fontSize={27} fill={C.muted} stroke={halo} strokeWidth={9} paintOrder="stroke">{sub}</text> : null}
    </g>
  );
};
const Badge = ({ ll, n, col, dx, dy }: { ll: LL; n: string; col: string; dx: number; dy: number }) => {
  const [x, y] = pt(ll);
  return (<g transform={`translate(${x + dx} ${y + dy})`}><rect x={-52} y={-30} width={104} height={60} rx={30} fill={col} /><text y={13} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={36} fill="#fff">{n}</text></g>);
};

export const PaphosLook: React.FC = () => (
  <AbsoluteFill style={{ background: "#BFDDEE" }}>
    <Fonts />
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id="sea" cx="0.75" cy="0.45" r="0.95"><stop offset="0" stopColor="#D6EBF5" /><stop offset="0.55" stopColor="#B4D7EA" /><stop offset="1" stopColor="#8FC0DC" /></radialGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
        <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFDDEE" /><stop offset="1" stopColor="#BFDDEE" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sea)" />
      <path d={paths(COAST)} fill="none" stroke="#EAF6FB" strokeWidth={46} strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" opacity={0.95} />
      <Island x={OX} y={OY} w={CAMW} stroke="none" fill={LAND} />
      <path d={paths(COAST)} fill="none" stroke={LAND} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      <path d={paths(COAST)} fill="none" stroke="#7FAFC9" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" opacity={0.8} />
      <path d={paths([...(R.residential || []), ...(R.unclassified || []), ...(R.living_street || [])])} fill="none" stroke="#E7DFCD" strokeWidth={2.2} strokeLinecap="round" />
      <path d={paths(R.tertiary || [])} fill="none" stroke="#DED4BE" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={paths(R.secondary || [])} fill="none" stroke="#D6CBB2" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={paths([...(R.primary || []), ...(R.primary_link || [])])} fill="none" stroke="#CABD9F" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={paths([...(R.motorway || []), ...(R.trunk || []), ...(R.motorway_link || []), ...(R.trunk_link || [])])} fill="none" stroke="#BDAE8C" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />

      {beaches.map(([n, ll]) => { const [x, y] = pt(ll as LL); return <circle key={n as string} cx={x} cy={y} r={8} fill="#F4C95D" stroke="#fff" strokeWidth={3} />; })}

      {(["613", "615", "612"] as const).map((r) => (
        <g key={r}>
          <path d={path(ROUTE[r])} fill="none" stroke={LINE[r]} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" opacity={0.28} filter="url(#soft)" />
          <path d={path(ROUTE[r])} fill="none" stroke="#fff" strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
          <path d={path(ROUTE[r])} fill="none" stroke={LINE[r]} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          {STOPS[r].map(([n, ll], i) => { const [x, y] = pt(ll); return <circle key={i} cx={x} cy={y} r={4.2} fill="#fff" />; })}
        </g>
      ))}

      {PLACES.map(([n, ll, dx, dy, a]) => { const [x, y] = pt(ll); return <text key={n} x={x + dx} y={y + dy} textAnchor={a} fontFamily={FONT.body} fontWeight={600} fontSize={30} fill={C.muted} stroke={LAND} strokeWidth={9} paintOrder="stroke">{n}</text>; })}
      <Tag ll={[34.711481, 32.488988]} name="Paphos Airport" col={C.ink} dx={-30} dy={64} anchor="middle" />
      <Tag ll={[34.770085, 32.410721]} name="Change here" sub="Tombs of the Kings station" col={C.ink} dx={-36} dy={-2} anchor="end" halo={SEA} />
      <Tag ll={[34.7545, 32.4165]} name="Kato Paphos" sub="Harbour and castle" col={LINE["612"]} dx={-36} dy={70} anchor="end" halo={SEA} />
      <Tag ll={[34.778616, 32.422114]} name="Old town" sub="Karavella station" col={LINE["613"]} dx={36} dy={-34} />
      <Tag ll={[34.854934, 32.369871]} name="Coral Bay" col={LINE["615"]} dx={36} dy={14} />
      <Badge ll={[34.726651, 32.516124]} n="612" col={LINE["612"]} dx={-10} dy={-62} />
      <Badge ll={[34.762028, 32.450323]} n="613" col={LINE["613"]} dx={74} dy={34} />
      <Badge ll={[34.826877, 32.392262]} n="615" col={LINE["615"]} dx={-96} dy={0} />

      <rect width={W} height={620} fill="url(#top)" />
      <text x={64} y={330} fontFamily={FONT.body} fontWeight={700} fontSize={30} fill={C.sun} letterSpacing={3}>JUST LANDED · PAPHOS</text>
      <text x={64} y={430} fontFamily={FONT.display} fontWeight={800} fontSize={96} fill={C.ink} letterSpacing={-4}>Remember</text>
      <text x={64} y={530} fontFamily={FONT.display} fontWeight={800} fontSize={96} fill={C.ink} letterSpacing={-4}>two numbers.</text>
    </svg>
  </AbsoluteFill>
);
