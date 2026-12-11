import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, seg } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Island, pinAt } from "../kit/island";
import { EndCard } from "../kit/EndCard";
import east from "../data/east.json";
import voice from "../data/landed-voice.json";

/** d01 "You've landed at Larnaca": cut to the narration (public/audio/d01/vo3.mp3, Pearl, starts at frame LEAD).
 * Times below are in the first narration's seconds; `warp` moves each to the same word in Pearl's read. */
export const LANDED_DUR = 1797;
const W = 1080, H = 1920, LEAD = 12;
const PAIRS = voice.pairs as [number, number][];
const warp = (sec: number) => {
  const last = PAIRS[PAIRS.length - 1];
  if (sec >= last[0]) return sec + (last[1] - last[0]);
  let i = 1;
  while (PAIRS[i][0] < sec) i++;
  const [a0, b0] = PAIRS[i - 1], [a1, b1] = PAIRS[i];
  return b0 + ((sec - a0) / (a1 - a0)) * (b1 - b0);
};
const at = (sec: number) => Math.round(LEAD + warp(sec) * 30);
type LL = [number, number];
type P = readonly [number, number];
const R = east.roads as unknown as Record<string, LL[][]>;
const ROUTE = east.route as unknown as Record<string, LL[]>;
const COAST = east.coast as unknown as LL[][];
const KM = east.km.direct;
const AIRPORT: LL = [34.871085, 33.606848], TOWN: LL = [34.9167, 33.6271], NAPA: LL = [34.9884, 34.0004], PROTARAS: LL = [35.0176, 34.0477];
const TOWNS: [string, LL, "t" | "b"][] = [["Larnaca", [34.9135, 33.6365], "b"], ["Oroklini", [34.9704, 33.6672], "t"], ["Pyla", [34.9777, 33.6903], "b"], ["Xylofagou", [34.9771, 33.8497], "b"], ["Sotira", [34.9782, 33.9188], "t"]];

const CAM_A = { w: 960, c: [35.02, 33.25] as LL, cy: 1080 };
const CAM_B = { w: 4000, c: [34.945, 33.805] as LL, cy: 1100 };
const ZOOM: [number, number] = [at(5.5), at(8.2)];
const cam = (f: number) => {
  const t = seg(f, ZOOM[0], ZOOM[1]);
  const w = CAM_A.w * Math.pow(CAM_B.w / CAM_A.w, t);
  const c: LL = [CAM_A.c[0] + (CAM_B.c[0] - CAM_A.c[0]) * t, CAM_A.c[1] + (CAM_B.c[1] - CAM_A.c[1]) * t];
  const cy = CAM_A.cy + (CAM_B.cy - CAM_A.cy) * t;
  const [px, py] = pinAt(c, 0, 0, w);
  return { w, x: W / 2 - px, y: cy - py, t };
};
type K = ReturnType<typeof cam>;
const pt = (ll: LL, k: K): P => pinAt(ll, k.x, k.y, k.w);
const path = (pts: LL[], k: K) => pts.map((ll, i) => { const [x, y] = pt(ll, k); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
const paths = (ways: LL[][], k: K) => ways.map((w) => path(w, k)).join(" ");
const along = (pts: LL[], t: number, k: K): P => {
  const s = pts.map((ll) => pt(ll, k));
  const d = s.slice(1).map((p, i) => Math.hypot(p[0] - s[i][0], p[1] - s[i][1]));
  let left = d.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, t));
  for (let i = 0; i < d.length; i++) { if (left <= d[i]) { const u = d[i] ? left / d[i] : 0; return [s[i][0] + (s[i + 1][0] - s[i][0]) * u, s[i][1] + (s[i + 1][1] - s[i][1]) * u]; } left -= d[i]; }
  return s[s.length - 1];
};

const BUS: LL[] = [...ROUTE.toTown, ...ROUTE.fromTown];
/** Chapters, cut to the voice. `go` is when the line starts to draw and `len` how long it takes. */
const WAYS = [
  { id: "transfer", name: "Transfer", tag: "Already booked", col: C.ink, from: at(10.9), to: at(15.7), go: at(12.8), len: 70, pts: ROUTE.direct, top: 45,
    rows: [["Your driver meets you in arrivals", 12.8], ["You're sorted", 14.8]] as [string, number][] },
  { id: "shuttle", name: "Shuttle", tag: "No changes", col: C.sun, from: at(15.7), to: at(24.0), go: at(17.4), len: 104, pts: ROUTE.direct, top: 45,
    rows: [["Leaves from right outside arrivals", 16.9], ["Straight to Ayia Napa", 19.0], ["Then Protaras, in about an hour", 21.2], ["No changes", 22.9]] as [string, number][] },
  { id: "bus", name: "Bus", tag: "On a budget", col: C.sea, from: at(24.0), to: at(32.1), go: at(25.3), len: 188, pts: BUS, top: 120,
    rows: [["Local bus into Larnaca", 25.3], ["Then the Intercity", 27.0], ["The cheapest way", 28.6], ["Allow at least 2 hours", 29.9]] as [string, number][] },
  { id: "taxi", name: "Taxi", tag: "No booking", col: C.olive, from: at(32.1), to: at(42.9), go: at(33.6), len: 100, pts: ROUTE.direct, top: 45,
    rows: [["A rank right outside arrivals", 33.6], ["€65–75 by taxi (estimate)", 35.9], ["For up to four people", 38.6], ["Agree the price before you set off", 40.6]] as [string, number][] },
];

const Big = ({ p, label, o, side }: { p: P; label: string; o: number; side: "t" | "b" }) => (
  <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
    <circle r={26} fill={C.ink} opacity={0.14} /><circle r={14} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <text y={side === "t" ? -36 : 62} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={42} fill={C.ink} stroke="#F6F3EC" strokeWidth={10} paintOrder="stroke" letterSpacing={-0.5}>{label}</text>
  </g>
);


/**
 * The site in the hand, as Dami recorded it on his own phone (dark mode): search, pick the hotel, then what's around it.
 * The phone's own status bar (clock, battery, the red recording dot) is cropped off and ours drawn in its place.
 */
const SEARCH = at(46.2), PICK = at(47.1);
const Hand = ({ f, y }: { f: number; y: number }) => {
  const w = 780, h = 1560, bez = 16, sw = w - bez * 2, k = sw / 1206, crop = 200 * k, status = 64;
  const tap = (a: number, x: number, yy: number) => {
    const t = seg(f, a, a + 14);
    return t > 0 && t < 1 ? <div style={{ position: "absolute", left: x * k - 60, top: status + yy * k - crop - 60, width: 120, height: 120, borderRadius: 60, background: "rgba(255,255,255,.35)", transform: `scale(${0.4 + 0.8 * t})`, opacity: 1 - t }} /> : null;
  };
  const media: React.CSSProperties = { position: "absolute", left: 0, top: status - crop, width: sw };
  return (
    <div style={{ position: "absolute", left: 150, top: y, width: w, height: h, filter: "drop-shadow(0 40px 60px rgba(10,20,40,.45))" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 86, background: "linear-gradient(135deg,#3a3d44 0%,#16181c 38%,#0c0d10 62%,#2b2e34 100%)" }} />
      <div style={{ position: "absolute", left: bez, top: bez, width: sw, height: h - bez * 2, borderRadius: 72, overflow: "hidden", background: C.night }}>
        {f < SEARCH ? <Img src={staticFile("rec/search1.png")} style={media} /> : null}
        {f >= SEARCH && f < PICK ? <Img src={staticFile("rec/search2.png")} style={media} /> : null}
        {f >= PICK ? <Sequence from={PICK} layout="none"><OffthreadVideo src={staticFile("rec/around.mp4")} muted playbackRate={1.9} style={media} /></Sequence> : null}
        {tap(at(45.6), 328, 1015)}
        {tap(at(46.6), 392, 2183)}
        <div style={{ position: "absolute", left: 0, top: 0, width: sw, height: status, background: C.night, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", boxSizing: "border-box", fontFamily: FONT.body, fontWeight: 600, fontSize: 28, color: C.nightInk }}>
          <span>9:41</span>
          <span style={{ position: "absolute", left: sw / 2 - 90, top: 12, width: 180, height: 44, borderRadius: 22, background: "#000" }} />
          <span style={{ width: 44, height: 20, borderRadius: 6, border: `2px solid ${C.nightMuted}`, boxSizing: "border-box" }} />
        </div>
      </div>
    </div>
  );
};

export const Landed = () => {
  const f = useCurrentFrame();
  const k = cam(f);
  const A = pt(AIRPORT, k), T = pt(TOWN, k), N = pt(NAPA, k), PR = pt(PROTARAS, k);
  const draw = seg(f, 4, at(1.4));
  const detail = seg(f, ZOOM[0] + 24, ZOOM[1]);
  const arrive = seg(f, at(42.7), at(43.4));
  const mapOut = 1 - arrive;
  const vol = (a: number, b: number, v: number, fade = 20) => (fr: number) => v * interpolate(fr, [0, fade, b - a - fade, b - a], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#D5E6F1" }}>
      <Fonts />
      <Sequence from={LEAD}><Audio src={staticFile("audio/d01/vo3.mp3")} /></Sequence>
      <Sequence from={0} durationInFrames={at(11.2)}><Audio src={staticFile("audio/d01/airport.mp3")} volume={vol(0, at(11.2), 0.22, 40)} /></Sequence>
      <Sequence from={at(42.2)} durationInFrames={LANDED_DUR - at(42.2)}><Audio src={staticFile("audio/d01/waves.mp3")} volume={vol(at(42.2), LANDED_DUR, 0.3, 30)} /></Sequence>

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ opacity: mapOut }}>
        <defs><linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D5E6F1" /><stop offset="1" stopColor="#D5E6F1" stopOpacity={0} /></linearGradient></defs>
        <Island x={k.x} y={k.y} w={k.w} stroke="none" fill="#F6F3EC" />
        <g opacity={1 - detail}><Island x={k.x} y={k.y} w={k.w} stroke={C.ink} sw={5} dash={1} offset={1 - draw} /></g>
        {detail > 0 ? (
          <g opacity={detail}>
            <path d={paths(COAST, k)} fill="none" stroke="#9DB9CC" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
            <path d={paths(R.secondary, k)} fill="none" stroke="#E2DDD0" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            <path d={paths(R.primary, k)} fill="none" stroke="#D3CCBB" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <path d={paths([...R.motorway, ...R.trunk], k)} fill="none" stroke="#C2B9A4" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            {TOWNS.map(([n, ll, s]) => { const [x, y] = pt(ll, k); return (
              <g key={n}><circle cx={x} cy={y} r={7} fill={C.muted} /><text x={x} y={y + (s === "t" ? -18 : 40)} textAnchor="middle" fontFamily={FONT.body} fontWeight={600} fontSize={30} fill={C.muted} stroke="#F6F3EC" strokeWidth={8} paintOrder="stroke">{n}</text></g>
            ); })}
          </g>
        ) : null}

        {WAYS.map((w) => {
          const o = seg(f, w.from, w.from + 8) * (1 - seg(f, w.to - 8, w.to));
          if (o <= 0) return null;
          const t = seg(f, w.go, w.go + w.len);
          const onward = w.id === "shuttle" ? seg(f, at(21.2), at(22.8)) : 0;
          const dot = onward > 0 ? along(ROUTE.protaras, onward, k) : along(w.pts, t, k);
                    return (
            <g key={w.id} opacity={o}>
              <path d={path(w.pts, k)} fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
              <path d={path(w.pts, k)} fill="none" stroke={w.col} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
              {w.id === "shuttle" ? <path d={path(ROUTE.protaras, k)} fill="none" stroke={w.col} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - onward} /> : null}
              {w.id === "bus" ? (
                <g opacity={seg(f, at(26.2), at(26.6))} transform={`translate(${T[0]} ${T[1]})`}>
                  <circle r={20} fill={C.paper} stroke={w.col} strokeWidth={8} />
                  <text x={-34} y={-30} textAnchor="end" fontFamily={FONT.body} fontWeight={700} fontSize={30} fill={w.col} stroke="#F6F3EC" strokeWidth={9} paintOrder="stroke">Change here</text>
                </g>
              ) : null}
              <g transform={`translate(${dot[0]} ${dot[1]})`}><circle r={30} fill={w.col} opacity={0.3} /><circle r={17} fill={w.col} stroke="#fff" strokeWidth={6} /></g>
              {t > 0 && onward === 0 ? (
                <g transform={`translate(${Math.min(670, Math.max(200, dot[0]))} ${dot[1] - 118})`}>
                  <rect x={-172} y={-52} width={344} height={86} rx={22} fill={C.ink} />
                  <text textAnchor="middle" y={6} fontFamily={FONT.display} fontWeight={800} fontSize={44} fill={C.paper}>{w.id === "bus" ? (t < 1 ? `${Math.round(w.top * t)} min` : "At least 2 hours") : t < 1 ? `${Math.round(KM * t)} km · ${Math.round(w.top * t)} min` : `${KM} km · 45 min`}</text>
                </g>
              ) : null}
            </g>
          );
        })}

        <Big p={A} label="Larnaca Airport" o={seg(f, at(0.5), at(0.9))} side={k.t > 0.5 ? "b" : "t"} />
        <Big p={N} label="Ayia Napa" o={seg(f, at(6.0), at(6.4))} side="b" />
        <Big p={PR} label="Protaras" o={seg(f, at(7.6), at(8.0))} side="t" />

        <rect width={W} height={760} fill="url(#top)" opacity={detail} />

        {/* the opening: the series name, then who it is for */}
        <g opacity={seg(f, 6, 16) * (1 - seg(f, at(5.3), at(5.7)))}>
          <text x={64} y={330} fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={C.sun} letterSpacing={3}>LARNACA AIRPORT</text>
          <text x={64} y={452} fontFamily={FONT.display} fontWeight={800} fontSize={132} fill={C.ink} letterSpacing={-5}>Just landed.</text>
          <text x={64} y={540} fontFamily={FONT.body} fontWeight={600} fontSize={50} fill={C.ink} opacity={seg(f, at(1.8), at(2.2))}>Heading to Ayia Napa or Protaras?</text>
          <text x={64} y={610} fontFamily={FONT.body} fontWeight={600} fontSize={50} fill={C.muted} opacity={seg(f, at(4.5), at(4.9))}>Here&apos;s how to get there.</text>
        </g>
        <g opacity={seg(f, at(6.0), at(6.4)) * (1 - seg(f, at(10.7), at(11.0)))}>
          <text x={64} y={330} fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={C.sun} letterSpacing={3}>LARNACA AIRPORT TO AYIA NAPA</text>
          <text x={64} y={440} fontFamily={FONT.display} fontWeight={800} fontSize={104} fill={C.ink} letterSpacing={-4}>{Math.round(KM * seg(f, at(6.0), at(8.3)))} km away.</text>
          <text x={64} y={550} fontFamily={FONT.display} fontWeight={800} fontSize={104} fill={C.ink} letterSpacing={-4} opacity={seg(f, at(8.9), at(9.3))}>About 45 minutes.</text>
        </g>

        {WAYS.map((w, i) => {
          const o = seg(f, w.from, w.from + 10) * (1 - seg(f, w.to - 10, w.to));
          if (o <= 0) return null;
          return (
            <g key={w.id} opacity={o} transform={`translate(0 ${20 * (1 - seg(f, w.from, w.from + 12))})`}>
              <text x={64} y={330} fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={w.col} letterSpacing={3}>{`${i + 1} OF 4 · ${w.tag.toUpperCase()}`}</text>
              <text x={64} y={452} fontFamily={FONT.display} fontWeight={800} fontSize={124} fill={C.ink} letterSpacing={-4}>{w.name}</text>
              {w.rows.map(([r, sec], j) => {
                const a = seg(f, at(sec), at(sec) + 10);
                return (
                  <g key={r} opacity={a} transform={`translate(${-18 * (1 - a)} 0)`}>
                    <rect x={66} y={500 + j * 78} width={10} height={44} rx={5} fill={w.col} />
                    <text x={98} y={538 + j * 78} fontFamily={FONT.body} fontWeight={600} fontSize={48} fill={C.ink} letterSpacing={-0.5}>{r}</text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* arrival: our own Nissi sunrise, and the hotel's page in the hand */}
      {arrive > 0 && f < at(55.0) ? (
        <AbsoluteFill style={{ opacity: arrive }}>
          <Sequence from={at(42.7)}><OffthreadVideo src={staticFile("nissi-sunrise-tall.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} /></Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,19,21,.68), rgba(18,19,21,.2) 40%, rgba(18,19,21,.4))" }} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <g opacity={seg(f, at(43.1), at(43.5))}>
              <text x={64} y={300} fontFamily={FONT.body} fontWeight={700} fontSize={34} fill={C.sunNight} letterSpacing={3}>ONCE YOU&apos;VE ARRIVED</text>
              <text x={64} y={400} fontFamily={FONT.display} fontWeight={800} fontSize={92} fill={C.paper} letterSpacing={-3}>{f < at(52.2) ? "Find your hotel." : "All on one page."}</text>
            </g>
          </svg>
          <Hand f={f} y={interpolate(seg(f, at(44.2), at(45.0)), [0, 1], [1960, 470])} />
        </AbsoluteFill>
      ) : null}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <EndCard f={f} from={at(54.7)} W={W} H={H} link="welovecy.com" credit="Map: OpenStreetMap contributors · Times and the taxi fare are estimates, checked November 2026" />
      </svg>
    </AbsoluteFill>
  );
};
