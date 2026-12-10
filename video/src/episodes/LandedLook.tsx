import { AbsoluteFill } from "remotion";
import { C, FONT } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Island, pinAt } from "../kit/island";
import { Phone } from "../kit/Phone";
import east from "../data/east.json";

/** One frame of the version-two look: real roads, a routed line, places you pass, and the site in the hand. */
const W = 1080, H = 1920;
type LL = [number, number];
const CAM = { w: 4000, c: [34.945, 33.815] as LL, cy: 1010 };
const [cx, cy] = pinAt(CAM.c, 0, 0, CAM.w);
const K = { x: W / 2 - cx, y: CAM.cy - cy, w: CAM.w };
const pt = (ll: LL) => pinAt(ll, K.x, K.y, K.w);
const d = (pts: LL[]) => pts.map((ll, i) => { const [x, y] = pt(ll); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
const all = (ways: LL[][]) => ways.map(d).join(" ");
const R = east.roads as unknown as Record<string, LL[][]>;
const route = east.route as unknown as Record<string, LL[]>;
const TOWNS: [string, LL, "t" | "b"][] = [["Larnaca", [34.9135, 33.6365], "b"], ["Oroklini", [34.9704, 33.6672], "t"], ["Pyla", [34.9777, 33.6903], "b"], ["Xylofagou", [34.9771, 33.8497], "b"], ["Sotira", [34.9782, 33.9188], "t"]];

export const LandedLook = () => {
  const A = pt([34.871085, 33.606848]), N = pt([34.9884, 34.0004]), P = pt([35.0176, 34.0477]);
  const car = pt(route.direct[Math.round(route.direct.length * 0.58)]);
  return (
    <AbsoluteFill style={{ background: "#D5E6F1" }}>
      <Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D5E6F1" /><stop offset="1" stopColor="#D5E6F1" stopOpacity={0} /></linearGradient>
        </defs>
        <Island x={K.x} y={K.y} w={K.w} stroke="none" fill="#F6F3EC" />
        <path d={all(east.coast as unknown as LL[][])} fill="none" stroke="#9DB9CC" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <path d={all(R.secondary)} fill="none" stroke="#E2DDD0" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        <path d={all(R.primary)} fill="none" stroke="#D3CCBB" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d={all([...R.motorway, ...R.trunk])} fill="none" stroke="#C2B9A4" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {/* the drive, routed along the real roads */}
        <path d={d(route.direct)} fill="none" stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d(route.direct)} fill="none" stroke={C.sun} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d(route.protaras)} fill="none" stroke={C.sun} strokeWidth={9} strokeDasharray="4 16" strokeLinecap="round" />
        {TOWNS.map(([n, ll, s]) => { const [x, y] = pt(ll); return (
          <g key={n}><circle cx={x} cy={y} r={7} fill={C.muted} /><text x={x} y={y + (s === "t" ? -18 : 40)} textAnchor="middle" fontFamily={FONT.body} fontWeight={600} fontSize={30} fill={C.muted} stroke="#F6F3EC" strokeWidth={8} paintOrder="stroke">{n}</text></g>
        ); })}
        {[["Larnaca Airport", A, "b"], ["Ayia Napa", N, "b"], ["Protaras", P, "t"]].map(([n, p, s]) => { const q = p as readonly [number, number]; return (
          <g key={n as string} transform={`translate(${q[0]} ${q[1]})`}>
            <circle r={26} fill={C.ink} opacity={0.14} /><circle r={14} fill={C.paper} stroke={C.ink} strokeWidth={6} />
            <text y={s === "t" ? -36 : 62} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={42} fill={C.ink} stroke="#F6F3EC" strokeWidth={10} paintOrder="stroke" letterSpacing={-0.5}>{n as string}</text>
          </g>
        ); })}
        <g transform={`translate(${car[0]} ${car[1]})`}><circle r={30} fill={C.sun} opacity={0.3} /><circle r={17} fill={C.sun} stroke="#fff" strokeWidth={6} /></g>
        <g transform={`translate(${car[0] - 20} ${car[1] - 120})`}>
          <rect x={-120} y={-52} width={240} height={86} rx={22} fill={C.ink} />
          <text textAnchor="middle" y={6} fontFamily={FONT.display} fontWeight={800} fontSize={46} fill={C.paper}>31 of {east.km.direct} km</text>
          <path d="M-14 34 L0 52 L14 34 Z" fill={C.ink} />
        </g>
        <rect width={W} height={720} fill="url(#top)" />
        <text x={64} y={330} fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={C.sun} letterSpacing={3}>LARNACA AIRPORT TO AYIA NAPA</text>
        <text x={64} y={440} fontFamily={FONT.display} fontWeight={800} fontSize={104} fill={C.ink} letterSpacing={-4}>{east.km.direct} km by road.</text>
        <text x={64} y={550} fontFamily={FONT.display} fontWeight={800} fontSize={104} fill={C.ink} letterSpacing={-4}>About 45 minutes.</text>
      </svg>
      <Phone x={470} y={1150} w={560} h={800} src="capture/around-adams.png" scroll={0} clock="14:20" />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <text x={64} y={1330} fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={C.sea} letterSpacing={3}>WHEN YOU ARRIVE</text>
        <text x={64} y={1400} fontFamily={FONT.display} fontWeight={800} fontSize={58} fill={C.ink} letterSpacing={-1.5}>See what&apos;s</text>
        <text x={64} y={1466} fontFamily={FONT.display} fontWeight={800} fontSize={58} fill={C.ink} letterSpacing={-1.5}>around your</text>
        <text x={64} y={1532} fontFamily={FONT.display} fontWeight={800} fontSize={58} fill={C.ink} letterSpacing={-1.5}>hotel.</text>
      </svg>
    </AbsoluteFill>
  );
};
