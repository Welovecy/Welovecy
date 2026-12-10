import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, seg, smooth } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Island, pinAt } from "../kit/island";
import { EndCard } from "../kit/EndCard";
import data from "../data/landed.json";

export const LANDED_DUR = 1260;
const W = 1080, H = 1920;
type LL = [number, number];
const AIRPORT: LL = [34.871085, 33.606848];   // bus stop "Larnaka Airport", official feed
const TOWN: LL = [34.9167, 33.6271];          // Larnaca seafront stops
const NAPA: LL = [34.9884, 34.0004];          // Ag. Napa Monastery - Square
const PROTARAS: LL = [35.0176, 34.0477];      // Protaras, Vrisi Beach stop
// stops on the Larnaca to Ayia Napa road, west to east (the two that sit up in Paralimni are left out)
const ROAD: LL[] = (data.r711 as LL[]).filter(([la, ln]) => ln > 33.63 && ln <= 34.0004 && la < 35.02);

// camera: island width in px and the lat/lng at the centre of the frame
const CAM_A = { w: 960, c: [35.02, 33.25] as LL, cy: 1040 };
const CAM_B = { w: 4000, c: [34.945, 33.815] as LL, cy: 1330 };
const cam = (f: number) => {
  const t = seg(f, 118, 190);
  const w = CAM_A.w * Math.pow(CAM_B.w / CAM_A.w, t);
  const c: LL = [CAM_A.c[0] + (CAM_B.c[0] - CAM_A.c[0]) * t, CAM_A.c[1] + (CAM_B.c[1] - CAM_A.c[1]) * t];
  const cy = CAM_A.cy + (CAM_B.cy - CAM_A.cy) * t;
  const [px, py] = pinAt(c, 0, 0, w);
  return { w, x: W / 2 - px, y: cy - py };
};
const pt = (ll: LL, k: { w: number; x: number; y: number }) => pinAt(ll, k.x, k.y, k.w);
const line = (pts: (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const along = (pts: (readonly [number, number])[], t: number) => {
  const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = d.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, t));
  for (let i = 0; i < d.length; i++) { if (left <= d[i]) { const u = d[i] ? left / d[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u] as const; } left -= d[i]; }
  return pts[pts.length - 1];
};

const Pin = ({ p, label, o, big = false, side = "r" }: { p: readonly [number, number]; label: string; o: number; big?: boolean; side?: "r" | "l" | "t" | "b" }) => (
  <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
    <circle r={big ? 30 : 22} fill={C.ink} opacity={0.12} />
    <circle r={big ? 15 : 12} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <text x={side === "r" ? 34 : side === "l" ? -34 : 0} y={side === "t" ? -40 : side === "b" ? 66 : 14} textAnchor={side === "r" ? "start" : side === "l" ? "end" : "middle"} fontFamily={FONT.display} fontWeight={800} fontSize={big ? 46 : 40} fill={C.ink} letterSpacing={-0.5} stroke={C.paper} strokeWidth={10} paintOrder="stroke">{label}</text>
  </g>
);

const WAYS = [
  { n: "1", name: "Shuttle", tag: "Easiest", col: C.sun, from: 270, to: 540, clock: "45 min", rows: ["Stop right outside arrivals", "No changes", "Ayia Napa about 45 min", "Protaras about an hour"] },
  { n: "2", name: "Bus", tag: "Cheapest", col: C.sea, from: 540, to: 810, clock: "2 h +", rows: ["Local bus into Larnaca", "Then the Intercity, east", "One or two changes", "Allow 2 hours or more"] },
  { n: "3", name: "Taxi", tag: "Door to door", col: C.olive, from: 810, to: 1050, clock: "45 min", rows: ["Rank outside arrivals", "About 45 minutes", "€65–75 by taxi (estimate)", "Agree the price first"] },
];

const Card = ({ f, w }: { f: number; w: (typeof WAYS)[number] }) => {
  const o = seg(f, w.from, w.from + 10) * (1 - seg(f, w.to - 10, w.to));
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(0 ${24 * (1 - seg(f, w.from, w.from + 12))})`}>
      <text x={64} y={560} fontFamily={FONT.display} fontWeight={800} fontSize={330} fill={w.col} letterSpacing={-12}>{w.n}</text>
      <text x={268} y={452} fontFamily={FONT.display} fontWeight={800} fontSize={124} fill={C.ink} letterSpacing={-4}>{w.name}</text>
      <g transform="translate(272 492)">
        <rect width={w.tag.length * 25 + 52} height={62} rx={31} fill={w.col} />
        <text x={26} y={43} fontFamily={FONT.body} fontWeight={700} fontSize={36} fill={C.paper}>{w.tag}</text>
      </g>
      {w.rows.map((r, i) => {
        const a = seg(f, w.from + 22 + i * 26, w.from + 34 + i * 26);
        return (
          <g key={r} opacity={a} transform={`translate(${-18 * (1 - a)} 0)`}>
            <rect x={72} y={642 + i * 84} width={10} height={46} rx={5} fill={w.col} />
            <text x={104} y={682 + i * 84} fontFamily={FONT.body} fontWeight={600} fontSize={50} fill={C.ink} letterSpacing={-0.5}>{r}</text>
          </g>
        );
      })}
    </g>
  );
};

export const Landed = () => {
  const f = useCurrentFrame();
  const k = cam(f);
  const A = pt(AIRPORT, k), T = pt(TOWN, k), N = pt(NAPA, k), P = pt(PROTARAS, k);
  const road = ROAD.map((ll) => pt(ll, k));
  const direct = [A, ...road.filter((_, i) => i > 1), N];
  const viaTown = [A, T, ...road, N];
  const toProtaras = [N, P];
  const draw = seg(f, 6, 70);
  const zoomed = seg(f, 150, 190);
  const outro = seg(f, 1050, 1066);
  return (
    <AbsoluteFill style={{ background: "#DCEAF3" }}>
      <Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <pattern id="grid" width={90} height={90} patternUnits="userSpaceOnUse"><path d="M90 0H0V90" fill="none" stroke="#C6DAE8" strokeWidth={2} /></pattern>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCEAF3" /><stop offset="1" stopColor="#DCEAF3" stopOpacity={0} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />
        <Island x={k.x} y={k.y} w={k.w} stroke="none" fill={C.paper} />
        <Island x={k.x} y={k.y} w={k.w} stroke={C.ink} sw={5} dash={1} offset={1 - draw} />

        {/* the road east, quiet, once we are close */}
        <path d={line(viaTown)} fill="none" stroke={C.line} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={zoomed} />
        <path d={line(toProtaras)} fill="none" stroke={C.line} strokeWidth={16} strokeLinecap="round" opacity={zoomed} />

        {WAYS.map((w, i) => {
          const pts = i === 1 ? viaTown : direct;
          const len = i === 1 ? 190 : 110;
          const t = seg(f, w.from + 30, w.from + 30 + len);
          const o = seg(f, w.from, w.from + 8) * (1 - seg(f, w.to - 10, w.to));
          if (o <= 0) return null;
          const d = along(pts, t);
          const tail = i === 0 ? seg(f, w.from + 30 + len, w.from + 30 + len + 40) : 0;
          return (
            <g key={w.n} opacity={o}>
              <path d={line(pts)} fill="none" stroke={w.col} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={i === 2 ? "0.012 0.012" : 1} strokeDashoffset={i === 2 ? 0 : 1 - t} opacity={i === 2 ? t : 1} />
              {i === 0 ? <path d={line(toProtaras)} fill="none" stroke={w.col} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tail} /> : null}
              {i === 1 ? (
                <g opacity={seg(f, w.from + 46, w.from + 58)} transform={`translate(${T[0]} ${T[1]})`}>
                  <circle r={20} fill={C.paper} stroke={w.col} strokeWidth={8} />
                  <text x={36} y={50} textAnchor="start" fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={w.col} stroke={C.paper} strokeWidth={9} paintOrder="stroke">Change in Larnaca</text>
                </g>
              ) : null}
              <g transform={`translate(${(tail ? along(toProtaras, tail) : d)[0]} ${(tail ? along(toProtaras, tail) : d)[1]})`}>
                <circle r={30} fill={w.col} opacity={0.25} />
                <circle r={17} fill={w.col} stroke={C.paper} strokeWidth={6} />
              </g>
              {/* the clock that runs with the dot */}
              <g transform="translate(828 1500)" opacity={seg(f, w.from + 24, w.from + 34)}>
                <rect x={-180} y={-78} width={360} height={132} rx={32} fill={C.ink} />
                <text textAnchor="middle" y={-28} fontFamily={FONT.body} fontWeight={600} fontSize={28} fill={C.nightMuted} letterSpacing={2}>TO AYIA NAPA</text>
                <text textAnchor="middle" y={30} fontFamily={FONT.display} fontWeight={800} fontSize={62} fill={C.paper} letterSpacing={-1}>{t < 1 ? `${Math.round((i === 1 ? 120 : 45) * t)} min` : w.clock}</text>
              </g>
            </g>
          );
        })}

        <Pin p={A} label="Larnaca Airport" o={seg(f, 60, 72)} big side={zoomed > 0.5 ? "r" : "t"} />
        <Pin p={N} label="Ayia Napa" o={seg(f, 196, 208)} side="b" />
        <Pin p={P} label="Protaras" o={seg(f, 208, 220)} side="t" />

        <rect width={W} height={760} fill="url(#fade)" opacity={zoomed} />

        {/* cold open */}
        <g opacity={seg(f, 70, 82) * (1 - seg(f, 112, 122))}>
          <text x={72} y={420} fontFamily={FONT.display} fontWeight={800} fontSize={128} fill={C.ink} letterSpacing={-4}>You&apos;ve landed.</text>
          <text x={72} y={548} fontFamily={FONT.display} fontWeight={800} fontSize={128} fill={C.sun} letterSpacing={-4}>Now what?</text>
        </g>
        <g opacity={seg(f, 200, 212) * (1 - seg(f, 258, 268))}>
          <text x={72} y={400} fontFamily={FONT.display} fontWeight={800} fontSize={96} fill={C.ink} letterSpacing={-3}>Your sunbed is</text>
          <text x={72} y={510} fontFamily={FONT.display} fontWeight={800} fontSize={96} fill={C.ink} letterSpacing={-3}>45 minutes east.</text>
          <text x={72} y={610} fontFamily={FONT.body} fontWeight={600} fontSize={54} fill={C.muted}>Three ways to get there.</text>
        </g>
        {WAYS.map((w) => <Card key={w.n} f={f} w={w} />)}
      </svg>

      {/* which one: over our own Nissi sunrise */}
      {f >= 1040 && f < 1180 ? (
        <AbsoluteFill style={{ opacity: outro }}>
          <Sequence from={1040}><OffthreadVideo src={staticFile("nissi-sunrise-tall.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} /></Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,19,21,.55), rgba(18,19,21,.15) 45%, rgba(18,19,21,.55))" }} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {[["Landing late, or lots of bags?", "Taxi.", C.paper], ["Travelling light, in the daytime?", "Bus.", C.paper], ["Everyone else?", "Shuttle.", C.sunNight]].map(([q, a, col], i) => {
              const o = seg(f, 1058 + i * 30, 1070 + i * 30);
              return (
                <g key={q} opacity={o} transform={`translate(0 ${16 * (1 - o)})`}>
                  <text x={72} y={420 + i * 250} fontFamily={FONT.body} fontWeight={600} fontSize={50} fill={C.paper} opacity={0.9}>{q}</text>
                  <text x={72} y={530 + i * 250} fontFamily={FONT.display} fontWeight={800} fontSize={120} fill={col} letterSpacing={-4}>{a}</text>
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      ) : null}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <EndCard f={f} from={1176} W={W} H={H} link="welovecy.com" credit="Map: OpenStreetMap contributors · Times and taxi fare are estimates, checked November 2026" />
      </svg>
    </AbsoluteFill>
  );
};
