import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, life, mix, s as sec, seg, smooth, T } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Phone } from "../kit/Phone";
import { blinkAt, Emo, Jess, mixEmo, Pose, Suitcase, Tom } from "../kit/duo";
import { Bus, FinikoudesBase, KioskAndShelter, Lamp, lightAt, Mini, Palm, Umbrella, UMBRELLAS, WORLD } from "../kit/finikoudes";
import { PromBack, TerraceBack } from "../kit/promenade";
import lines from "./a02-lines.json";
import ep from "./a02-not-yet.json";

type Line = { who: "tom" | "jess"; text: string; file: string; dur: number; env: number[] };
const LINES = lines as Line[];
/** When each spoken line starts, in seconds. The pictures are timed to these. */
const AT = ep.at as number[];
export const DUR = sec(65);

const kf = (f: number, keys: [number, number][]) =>
  interpolate(f, keys.map((k) => sec(k[0])), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m) % 60).padStart(2, "0")}`;
const INK = C.ink;

/** Scenes, in seconds. */
const SC = { wide1: [0, 2.6], beach: [2.6, 22], table: [22, 31.8], town: [31.8, 50.4], gold: [50.4, 56.9], wide2: [56.9, 59.6], end: [59.6, 62.8], install: [62.8, 65] } as const;
const on = (f: number, k: keyof typeof SC, pad = 0) => f >= sec(SC[k][0]) - pad && f < sec(SC[k][1]) + pad;
const fadeIn = (f: number, k: keyof typeof SC) => (SC[k][0] === 0 ? 1 : seg(f, sec(SC[k][0]) - 4, sec(SC[k][0]) + 5));

/** Phone screens: real captures of welovecy.com. x, y, w, h are CSS px on the page. */
type Screen = { g: number; from: number; to: number; src: string; head?: string; scroll: (f: number) => number; ring?: [number, number, number, number, number]; tap?: [number, number, number]; label: string };
const fix = (n: number) => () => n;
const SCREENS: Screen[] = [
  { g: 0, from: 8.6, to: 11.4, src: "capture/fin/p-weather.png", head: "capture/fin/p-weather-head.png", scroll: (f) => kf(f, [[8.9, 296], [10, 336]]), ring: [18, 628, 354, 96, 9.9], label: "Live weather" },
  { g: 1, from: 12.3, to: 14.5, src: "capture/ny/p-flba.png", head: "capture/ny/p-flba-head.png", scroll: fix(196), ring: [18, 516, 354, 80, 13.2], label: "Live departures" },
  { g: 1, from: 14.5, to: 15.9, src: "capture/ny/p-flba-open.png", head: "capture/ny/p-flba-head.png", scroll: fix(196), ring: [18, 516, 354, 201, 14.5], tap: [195, 556, 14.3], label: "Live departures" },
  { g: 1, from: 15.9, to: 17.3, src: "capture/ny/p-sea.png", head: "capture/ny/p-sea-head.png", scroll: fix(346), tap: [231, 490, 17.05], label: "Seafood near you" },
  { g: 1, from: 17.3, to: 19.8, src: "capture/ny/p-sea-here.png", head: "capture/ny/p-sea-head.png", scroll: fix(346), ring: [20, 526, 350, 106, 17.8], tap: [195, 578, 19.55], label: "Seafood, closest first" },
  { g: 1, from: 19.8, to: 22, src: "capture/fin/p-ocean.png", head: "capture/fin/p-ocean-head.png", scroll: (f) => kf(f, [[20.1, 0], [21.6, 96]]), label: "Ocean Basket" },
  { g: 2, from: 27.2, to: 28.3, src: "capture/ny/ask-1.png", scroll: fix(0), tap: [351, 614, 28.05], label: "Ask Aphrodite" },
  { g: 2, from: 28.3, to: 29.5, src: "capture/ny/ask-2.png", scroll: fix(0), label: "Ask Aphrodite" },
  { g: 2, from: 29.5, to: 31.7, src: "capture/ny/ask-s0.png", scroll: fix(0), ring: [28, 240, 322, 96, 30.2], label: "Aphrodite's answer" },
  { g: 3, from: 32.2, to: 34.4, src: "capture/ny/p-laz.png", head: "capture/ny/p-laz-head.png", scroll: (f) => kf(f, [[32.7, 0], [33.9, 170]]), tap: [200, 766, 34.2], label: "Church of Saint Lazarus" },
  { g: 3, from: 34.4, to: 35.8, src: "capture/ny/p-laz-saved.png", head: "capture/ny/p-laz-head.png", scroll: fix(170), ring: [166, 728, 68, 78, 34.4], label: "Saved for later" },
  { g: 4, from: 39.3, to: 40.7, src: "capture/ny/ask-0.png", scroll: fix(0), label: "Aphrodite, the AI guide" },
  { g: 5, from: 43, to: 47.4, src: "capture/fin/p-leave.png", head: "capture/fin/p-leave-head.png", scroll: (f) => kf(f, [[43.4, 1150], [44.4, 1262]]), ring: [22, 1630, 346, 144, 44.6], label: "Leaving by bus" },
];
const GROUPS: [number, number][] = [];
SCREENS.forEach((x) => { const g = GROUPS[x.g]; GROUPS[x.g] = g ? [Math.min(g[0], x.from), Math.max(g[1], x.to)] : [x.from, x.to]; });
const phoneUp = (f: number, lead = 0) => Math.max(...GROUPS.map(([a, b]) => life(f, sec(a) - lead, sec(b), 10, 10)));

/** Faces for each line, by line number (1 to 20). */
const E = (brow: number, tilt: number, lid: number, smile: number, wide: number): Emo => ({ brow, tilt, lid, smile, wide });
const EMO: Emo[] = [
  E(0.2, 0.8, 0, -0.2, 0.1), E(0, 0, 0.35, 0.45, 0), E(0.3, 1, 0, -0.3, 0.2), E(0.3, -0.3, 0.3, 0.3, 0), E(0.5, 1, 0, -0.4, 0.4),
  E(0.1, 0, 0.2, 0.55, 0), E(0.5, 0, 0, 0.25, 0.1), E(1, 0, 0, 0.1, 0.8), E(0.3, 0, 0, 0.9, 0), E(0.7, 0.4, 0, 0.35, 0.3),
  E(0.1, 0, 0.3, 0.85, 0), E(0.8, 0, 0, 0.45, 0.4), E(0.2, 0, 0.1, 0.4, 0), E(0.9, 0.6, 0, -0.1, 0.6), E(0, 0.3, 0.3, -0.1, 0),
  E(0.3, 0, 0, 0.75, 0), E(0.6, 0, 0, 1, 0.2), E(0.5, -0.5, 0.4, 0.75, 0), E(0.9, 0.3, 0, 0.5, 0.7), E(0.2, 0, 0.7, 0.95, 0),
];
const REST: Record<"tom" | "jess", Emo> = { tom: E(0.1, 0.5, 0, 0, 0), jess: E(0, 0, 0.25, 0.4, 0) };

const speaking = (f: number) => LINES.findIndex((l, i) => f >= sec(AT[i]) && f < sec(AT[i]) + l.env.length);
const openOf = (who: "tom" | "jess", f: number) => {
  const i = speaking(f);
  if (i < 0 || LINES[i].who !== who) return 0;
  const e = LINES[i].env, k = f - sec(AT[i]);
  const v = ((e[k - 1] ?? 0) + 2 * e[k] + (e[k + 1] ?? 0)) / 4;
  return v > 0.14 ? Math.min(1, v * 1.08) : 0;
};
const emoOf = (who: "tom" | "jess", f: number): Emo => {
  let prev = REST[who], cur = REST[who], at = -100;
  LINES.forEach((l, i) => { if (l.who === who && f >= sec(AT[i]) - 8) { prev = cur; cur = EMO[i]; at = sec(AT[i]) - 8; } });
  // settle back towards rest a while after the line
  const last = LINES.reduce((m, l, i) => (l.who === who && f >= sec(AT[i]) ? sec(AT[i]) + l.env.length : m), -1000);
  const e = mixEmo(prev, cur, seg(f, at, at + 9));
  return mixEmo(e, mixEmo(cur, REST[who], 0.55), seg(f, last + 30, last + 60));
};

/** Music level for a frame: low under speech, up in the gaps, up again for the walk and the ending. */
const musicAt = (g: number) => {
  const t = g / 30;
  const talk = LINES.some((l, i) => g >= sec(AT[i]) - 5 && g < sec(AT[i]) + l.env.length + 5);
  if (t >= 56.9) return 0.42;
  if (t >= 46.7) return talk ? 0.2 : 0.3; // the break is quiet in the song itself
  if (t >= 32 && t < 35.9) return 0.3;
  return talk ? 0.09 : 0.17;
};

/** One subtitle, with a pointer to whoever is speaking. */
const Sub = ({ f, up }: { f: number; up: number }) => {
  const i = LINES.findIndex((l, k) => f >= sec(AT[k]) - 1 && f < sec(AT[k]) + l.env.length + 7);
  if (i < 0) return null;
  const l = LINES[i], a = sec(AT[i]) - 1, b = sec(AT[i]) + l.env.length + 7;
  const o = seg(f, a, a + T.quick) * (1 - seg(f, b - T.quick, b));
  const tom = l.who === "tom";
  const y = 880 + (1262 - 880) * up;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y + 10 * (1 - seg(f, a, a + T.quick)), display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ position: "relative", transform: `translateX(${(tom ? -150 : 150) * (1 - up * 0.6)}px)`, background: tom ? C.paper : C.ink, color: tom ? C.ink : C.paper, borderRadius: 30, padding: "18px 34px 20px", fontFamily: FONT.display, fontWeight: 700, fontSize: 54, letterSpacing: -0.6, lineHeight: 1.15, maxWidth: 820, textAlign: "center", boxShadow: "0 10px 30px rgba(10,20,40,.18)" }}>
        {l.text}
        <div style={{ position: "absolute", left: "50%", bottom: -15, width: 30, height: 30, marginLeft: -15, background: tom ? C.paper : C.ink, transform: "rotate(45deg)", borderRadius: 5 }} />
      </div>
    </div>
  );
};

/** Sky, sea and sand behind the two of them. The beach faces east, so late sun comes from behind the camera. */
const BeachBack = ({ f, warm, bare }: { f: number; warm: number; bare?: boolean }) => {
  const hz = 760, shore = 1190;
  const dusk = Math.max(0, (warm - 0.6) / 0.4);
  const light = { sx: 0, sy: 0, warm };
  return (
    <g>
      <defs>
        <linearGradient id="ny-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(mix("#6FB4E6", "#8FB3D6", Math.min(1, warm * 1.6)), "#8C97C6", dusk)} /><stop offset="0.62" stopColor={mix(mix("#BFE0F5", "#F3D3B4", Math.min(1, warm * 1.6)), "#F2B7B0", dusk)} /><stop offset="1" stopColor={mix(mix("#DFF1FB", "#FBD9B0", Math.min(1, warm * 1.6)), "#FBC58E", dusk)} /></linearGradient>
        <linearGradient id="ny-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#1F6FA8", "#3B6C9C", warm)} /><stop offset="0.7" stopColor={mix("#49A0CF", "#6FA1C0", warm)} /><stop offset="1" stopColor={mix("#A8DCEB", "#D9D2C2", warm)} /></linearGradient>
        <linearGradient id="ny-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#F3E6C8", "#F6D9AC", warm)} /><stop offset="1" stopColor={mix("#E6CF9F", "#ECC68F", warm)} /></linearGradient>
      </defs>
      <rect x={-100} y={-200} width={1280} height={hz + 200} fill="url(#ny-sky)" />
      {[[120, 300, 1.5], [700, 210, 2], [980, 460, 1.2], [-240, 520, 1.6]].map(([cx, cy, sc], i) => {
        const x = ((cx + f * 0.16 * (1 + i * 0.3) + 700) % 1700) - 350;
        return <g key={i} transform={`translate(${x} ${cy}) scale(${sc})`} fill="#FFFFFF" opacity={0.9}><ellipse cx={0} cy={0} rx={70} ry={18} /><ellipse cx={-30} cy={-12} rx={36} ry={16} /><ellipse cx={26} cy={-16} rx={44} ry={20} /></g>;
      })}
      {/* the flight they are talking about: a jet heading south to the airport */}
      {(() => { const p = (f - sec(11.0)) / sec(3.6); if (p < 0 || p > 1) return null; const x = -160 + p * 1400, y = 300 + p * 150; return (
        <g>
          <path d={`M${x - 60} ${y - 6} L${Math.max(-160, x - 520)} ${y - 6 - (x - Math.max(-160, x - 520) - 60) * 0.107}`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
          <g transform={`translate(${x} ${y}) rotate(6) scale(2.1)`} fill="#FFFFFF" stroke={INK} strokeWidth={1.8} strokeLinejoin="round">
            <path d="M30 0 Q34 -4 24 -5 L-22 -5 Q-30 -4 -30 0 Q-30 3 -22 3 L24 3 Q32 3 30 0 Z" /><path d="M2 -4 L-14 -20 L-20 -20 L-10 -4 Z M2 2 L-14 16 L-20 16 L-10 2 Z M-22 -5 L-30 -16 L-34 -16 L-30 -4 Z" /><path d="M-30 -16 L-34 -16 L-31 -8 Z" fill={C.sea} />
          </g>
        </g>); })()}
      {/* gulls */}
      {[0, 1, 2].map((i) => { const x = ((f * (1.3 + i * 0.4) + i * 520) % 1500) - 200, y = 420 + i * 70 + Math.sin(f / 20 + i) * 16, w = 12 + Math.sin(f / 3.2 + i * 2) * 7; return <path key={i} d={`M${x - 20} ${y - w} Q${x - 8} ${y - w - 6} ${x} ${y} Q${x + 8} ${y - w - 6} ${x + 20} ${y - w}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />; })}
      <rect x={-100} y={hz} width={1280} height={shore - hz + 20} fill="url(#ny-sea)" />
      <path d={`M-100 ${hz} Q60 ${hz - 44} 220 ${hz - 26} Q330 ${hz - 40} 430 ${hz} Z`} fill={mix("#9DB6CC", "#C9A9A8", warm)} />
      {/* the marina wall to the north, and a ship far out */}
      <path d={`M-100 ${hz + 34} L250 ${hz + 30} Q330 ${hz + 30} 350 ${hz + 46}`} fill="none" stroke="#8D9298" strokeWidth={20} strokeLinecap="round" />
      {[20, 70, 130, 190, 250].map((x, i) => <path key={i} d={`M${x} ${hz + 22} L${x} ${hz - 30 - (i % 3) * 16}`} stroke={INK} strokeWidth={2.5} opacity={0.7} />)}
      <g transform={`translate(${820 - f * 0.05} ${hz})`} fill={mix("#56708A", "#7A6A76", warm)}><path d="M-44 0 L44 0 L36 -10 L-36 -10 Z" /><rect x={4} y={-22} width={18} height={12} /></g>
      <g transform={`translate(${520 + f * 0.12} ${hz + 120 + Math.sin(f / 18) * 3})`} stroke={INK} strokeWidth={3} strokeLinejoin="round"><path d="M-36 0 L36 0 L26 14 L-28 14 Z" fill="#FFFFFF" /><path d="M0 0 L0 -84 L40 -8 Z" fill="#FFFFFF" /><path d="M-4 -4 L-4 -70 L-30 -8 Z" fill={C.sun} /></g>
      {Array.from({ length: 11 }, (_, i) => {
        const y = hz + 30 + i * 34 + i * i * 0.7;
        let d = `M-100 ${y}`;
        for (let x = -100; x <= 1180; x += 30) d += ` L${x} ${y + Math.sin(x / 70 + f * 0.07 + i * 1.3) * (2 + i * 0.6)}`;
        return <path key={i} d={d} fill="none" stroke="#FFFFFF" strokeWidth={2.4 + i * 0.25} opacity={0.22 + i * 0.05} />;
      })}
      {dusk > 0 ? Array.from({ length: 14 }, (_, i) => <path key={`g${i}`} d={`M${380 + Math.sin(i * 2.1 + f / 9) * 30 - i * 6} ${hz + 40 + i * 28} l${200 + i * 16 + Math.sin(f / 7 + i) * 40} 0`} stroke="#FFE2A8" strokeWidth={5} strokeLinecap="round" opacity={0.5 * dusk * (0.5 + 0.5 * Math.sin(f / 5 + i * 1.7))} />) : null}
      <rect x={-100} y={shore} width={1280} height={900} fill="url(#ny-sand)" />
      {(() => { const pts = Array.from({ length: 44 }, (_, i) => `L${-100 + i * 30} ${shore + 8 + Math.sin(i * 0.8 + f / 13) * 7 + Math.sin(f / 27) * 9}`).join(" "); return <><path d={`M-100 ${shore} ${pts} L1180 ${shore - 40} L-100 ${shore - 40} Z`} fill="url(#ny-sea)" /><path d={`M-100 ${shore + 10} ${pts}`} fill="none" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" /></>; })()}
      {Array.from({ length: 40 }, (_, i) => { const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; return <path key={i} d={`M${r(1) * 1180 - 50} ${shore + 60 + r(2) * 640} l${24 + r(3) * 40} 0`} stroke="#B9A072" strokeWidth={2.4} opacity={0.3} strokeLinecap="round" />; })}
      {/* rows of folded winter umbrellas, and the wooden beach hut */}
      {bare ? null : Array.from({ length: 18 }, (_, i) => { const x = 250 + (i % 9) * 74 + Math.floor(i / 9) * 30, y = 1236 + Math.floor(i / 9) * 26; return <g key={`u${i}`} stroke={INK} strokeWidth={2.4}><path d={`M${x} ${y} L${x} ${y - 46}`} /><path d={`M${x - 5} ${y - 16} L${x} ${y - 50} L${x + 5} ${y - 16} Z`} fill="#FFFFFF" /></g>; })}
      {bare ? null : <g transform="translate(905 1262)" stroke={INK} strokeWidth={3.5} strokeLinejoin="round"><rect x={-70} y={-62} width={140} height={62} fill={mix("#B5683C", "#B8622F", warm)} /><path d="M-80 -62 L0 -88 L80 -62 Z" fill={mix("#8E4E2C", "#8F4A24", warm)} /><rect x={-46} y={-50} width={92} height={20} fill="#F4F1EA" /></g>}
      {/* winter umbrellas down the beach, and people walking the waterline */}
      {[[150, 1300, 2.3], [300, 1262, 1.9], [860, 1276, 2], [990, 1320, 2.4]].map(([x, y, sc], i) => <Umbrella key={i} x={x} y={y} s={sc} light={light} closed={i % 2 === 1} />)}
      {bare ? null : [[0, 1222, 1.1, 2.2], [700, 1226, -0.9, 2.3], [1500, 1218, 0.7, 2.1]].map(([x0, y, v, sc], i) => { const x = ((x0 + f * v + 3000) % 1500) - 200; return <Mini key={i} x={x} y={y} s={sc} light={{ sx: 0.2, sy: -0.5, warm }} walk={f / 3.4 + i} flip={v < 0} />; })}
      {bare ? null : <><Palm x={70} y={1500} h={640} r={220} f={f} i={3} light={light} big /><Palm x={1030} y={1470} h={580} r={200} f={f} i={8} light={light} big /></>}
      <rect x={-100} y={-200} width={1280} height={2300} fill="#FFB86A" opacity={0.2 * warm} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

/** The table by the sea: their dessert, and the suitcases with chairs of their own. */
const TableFront = ({ f }: { f: number }) => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={540} cy={1790} rx={640} ry={190} fill="#FFFFFF" />
    <ellipse cx={540} cy={1790} rx={640} ry={190} fill="none" stroke={C.line} strokeWidth={3} transform="translate(0 14)" />
    {[330, 750].map((x, i) => (
      <g key={i} transform={`translate(${x} 1740)`}>
        <ellipse cx={0} cy={0} rx={120} ry={38} fill="#FFFFFF" /><ellipse cx={0} cy={-2} rx={86} ry={25} fill="none" strokeWidth={2.5} opacity={0.4} />
        <path d="M-44 -6 L0 -64 L46 -6 Z" fill={i ? "#F3D08A" : "#7A4A2E"} /><path d="M-44 -6 Q0 12 46 -6" fill={i ? "#FFF3D6" : "#5A3420"} /><circle cx={2} cy={-66} r={9} fill="#C8362E" />
        <path d="M150 -10 L196 -34" fill="none" strokeWidth={7} />
      </g>
    ))}
    {[505, 590].map((x, i) => <g key={i} transform={`translate(${x} 1690)`}><path d="M-20 -78 L20 -78 L15 0 L-15 0 Z" fill="#DDF0FA" opacity={0.9} /><path d={`M-18 -44 L18 -44 L15 0 L-15 0 Z`} fill={C.sun} opacity={0.55} stroke="none" /><path d={`M12 -78 L${26 + Math.sin(f / 30 + i) * 2} -118`} fill="none" strokeWidth={4} stroke={C.sea} /></g>)}
  </g>
);
const ChairWithCase = ({ x, fill, f, flip }: { x: number; fill: string; f: number; flip?: boolean }) => (
  <g transform={`translate(${x} 1640) scale(${flip ? -1 : 1} 1)`} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-96 -330 Q-96 -372 -54 -372 L54 -372 Q96 -372 96 -330 L96 60 L-96 60 Z" fill="#FFFFFF" /><path d="M-96 -250 L96 -250 M-96 -170 L96 -170 M-96 -90 L96 -90 M-96 -10 L96 -10" fill="none" opacity={0.35} />
    <Suitcase x={0} y={40} s={0.92} fill={fill} tilt={Math.sin(f / 40) * 0.6 - 3} />
    <path d="M-112 60 L112 60" fill="none" strokeWidth={10} />
  </g>
);

/** The old town behind the seafront: stone, shutters, bunting and a bell tower. */
const TownBack = ({ f, warm }: { f: number; warm: number }) => (
  <g>
    <rect x={-100} y={-200} width={1280} height={1200} fill={mix("#BFE0F5", "#F6D9B4", warm)} />
    {/* the sun going down behind the roofs */}
    <defs><radialGradient id="ny-sun"><stop offset="0" stopColor="#FFF3C9" /><stop offset="0.35" stopColor="#FFD98A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient></defs>
    {(() => { const y = interpolate(f, [sec(31.8), sec(50.4)], [250, 520]); return <g><circle cx={880} cy={y} r={330} fill="url(#ny-sun)" /><circle cx={880} cy={y} r={64} fill="#FFE9A8" /></g>; })()}
    {/* bell tower */}
    <g stroke={INK} strokeWidth={5} strokeLinejoin="round" fill={mix("#E9D7B5", "#EFCB98", warm)}>
      <path d="M430 1000 L430 470 L650 470 L650 1000 Z" /><path d="M446 470 L446 330 L634 330 L634 470 Z" /><path d="M464 330 L464 220 L616 220 L616 330 Z" /><path d="M478 220 Q540 120 602 220 Z" fill={mix("#C96F4A", "#C9643C", warm)} /><path d="M540 150 L540 96 M522 114 L558 114" fill="none" />
      {[[500, 250, 80], [488, 360, 104], [480, 520, 120]].map(([x, y, w], i) => <path key={i} d={`M${x} ${y + 70} L${x} ${y + 24} Q${x + w / 2} ${y - 30} ${x + w} ${y + 24} L${x + w} ${y + 70} Z`} fill={mix("#7C8FA0", "#8A7C78", warm)} />)}
    </g>
    {/* houses either side */}
    {[[-60, 520, 440, "#F4EBDD"], [700, 600, 480, "#F1E2CE"]].map(([x, y, w, col], i) => (
      <g key={i} stroke={INK} strokeWidth={5} strokeLinejoin="round">
        <rect x={x as number} y={y as number} width={w as number} height={900} fill={mix(col as string, "#F3D4AC", warm)} />
        <path d={`M${(x as number) - 16} ${y} L${(x as number) + (w as number) + 16} ${y} L${(x as number) + (w as number)} ${(y as number) - 34} L${x} ${(y as number) - 34} Z`} fill={mix("#C96F4A", "#C9643C", warm)} />
        {[0, 1].map((k) => <g key={k} transform={`translate(${(x as number) + 70 + k * 190} ${(y as number) + 90})`}><rect x={0} y={0} width={110} height={170} rx={4} fill="#5E7F8F" /><path d="M55 0 L55 170" fill="none" /><path d="M-10 186 L120 186" fill="none" strokeWidth={8} /><rect x={-4} y={190} width={118} height={26} fill={[C.sun, "#C8362E"][k]} opacity={0.9} /></g>)}
        <path d={`M${(x as number) + 120} 1420 L${(x as number) + 120} 1130 Q${(x as number) + 200} 1050 ${(x as number) + 280} 1130 L${(x as number) + 280} 1420`} fill={mix("#6E5B4A", "#7A5A3E", warm)} />
      </g>
    ))}
    {/* bunting */}
    {[[-60, 560, 1140, 690], [-60, 760, 1140, 640]].map(([x1, y1, x2, y2], r) => (
      <g key={r}>
        <path d={`M${x1} ${y1} Q540 ${(y1 + y2) / 2 + 90} ${x2} ${y2}`} fill="none" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 15 }, (_, i) => { const t = (i + 0.5) / 15, x = x1 + (x2 - x1) * t, y = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + 90) + t * t * y2; return <path key={i} d={`M${x - 16} ${y} L${x + 16} ${y} L${x + Math.sin(f / 9 + i + r) * 6} ${y + 40} Z`} fill={["#FFFFFF", C.sea, C.sun][(i + r) % 3]} stroke={INK} strokeWidth={3} strokeLinejoin="round" />; })}
      </g>
    ))}
    {/* cobbles and people passing */}
    <rect x={-100} y={1420} width={1280} height={600} fill={mix("#D9CDBE", "#DDBE9A", warm)} /><path d="M-100 1420 L1180 1420" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={(i * 211) % 1180 - 40} cy={1460 + ((i * 97) % 400)} rx={34} ry={11} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.18} />)}
    {[[0, 1432, 1.3, 3.1], [900, 1440, -1.0, 3.3]].map(([x0, y, v, sc], i) => { const x = ((x0 + f * v + 3000) % 1500) - 200; return <Mini key={i} x={x} y={y} s={sc} light={{ sx: 0.3, sy: -0.2, warm }} walk={f / 3.4 + i} flip={v < 0} />; })}
    <rect x={-100} y={-200} width={1280} height={2300} fill="#FFB86A" opacity={0.18 * warm} style={{ mixBlendMode: "multiply" }} />
  </g>
);

/** The whole seafront from above, for the opening and the run for the bus. */
const Wide = ({ f, clock, cam, children }: { f: number; clock: number; cam: string; children?: React.ReactNode }) => {
  const light = lightAt(clock);
  const depth = [...UMBRELLAS].sort((p, q) => p[1] - q[1]);
  const walkers: [number, number, number, number][] = [[-80, 1290, 0.9, 1.5], [1200, 1340, -0.7, 1.6], [300, 1450, 0.6, 1.7], [900, 1262, -0.5, 1.45]];
  return (
    <g transform={cam}>
      <FinikoudesBase f={f} clock={clock} light={light} />
      {depth.map(([x, y, sc], i) => <Umbrella key={i} x={x} y={y} s={sc} light={light} closed={(i * 7) % 11 === 0} />)}
      {[-330, -170, -20, 130, 300, 420, 610, 905, 1050, 1210, 1380].map((x, i) => <Palm key={i} x={x} y={WORLD.prom + 26 + (i % 3) * 8} h={176 + (i * 37) % 60} r={56 + (i * 13) % 16} f={f} i={i} light={light} />)}
      {[-250, 60, 360, 660, 960, 1260].map((x, i) => <Lamp key={i} x={x} y={WORLD.prom + 44} s={1.05} lit={0} />)}
      <KioskAndShelter light={light} f={f} />
      {walkers.map(([x0, y, v, sc], i) => { const x = ((x0 + f * v * 2.2 + 2400) % 2000) - 400; return <Mini key={i} x={x} y={y} s={sc} light={light} walk={f / 3 + i} flip={v < 0} />; })}
      {[-140, 200, 520, 1010, 1330].map((x, i) => <Palm key={i} x={x} y={WORLD.road - 12} h={210 + (i * 29) % 50} r={66} f={f} i={i + 20} light={light} />)}
      {children}
      <rect x={-800} y={-1000} width={2700} height={3600} fill="#FFC27A" opacity={0.16 * light.warm} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};
const MiniCase = ({ x, y, fill }: { x: number; y: number; fill: string }) => <g stroke={INK} strokeWidth={2.4}><path d={`M${x} ${y - 30} L${x} ${y - 44}`} /><rect x={x - 8} y={y - 30} width={16} height={28} rx={4} fill={fill} /></g>;

const Pill = ({ children, dark, size = 34 }: { children: React.ReactNode; dark?: boolean; size?: number }) => (
  <div style={{ background: dark ? C.ink : C.paper, color: dark ? C.paper : C.ink, borderRadius: 999, padding: `${size * 0.36}px ${size * 0.8}px`, fontFamily: FONT.display, fontWeight: 700, fontSize: size, letterSpacing: -0.3, boxShadow: "0 8px 24px rgba(10,20,40,.22)", whiteSpace: "nowrap" }}>{children}</div>
);

/** Advert 02, "Not yet": two visitors on their last day, timed to the recorded dialogue. */
export const NotYet = ({ pearl }: { pearl?: string }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const CK: [number, number][] = [[0, 875], [8.6, 877], [11.4, 878], [12.3, 880], [15.9, 881], [22, 884], [24, 900], [27, 924], [31.8, 926], [32.2, 938], [36, 941], [40.8, 948], [43, 950], [47.4, 951], [50.4, 966], [52.9, 970], [56.9, 982], [59, 986]];
  const clock = interpolate(f, CK.map((k) => sec(k[0])), CK.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const WM: [number, number][] = [[0, 0.02], [22, 0.14], [31.8, 0.34], [43, 0.52], [50.4, 0.7], [51.6, 0.95], [56.9, 1]];
  const warm = interpolate(f, WM.map((k) => sec(k[0])), WM.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const up = phoneUp(f), arm = phoneUp(f, 10);
  const sp = speaking(f);
  const who = sp >= 0 ? LINES[sp].who : null;
  const quiet = f >= sec(50.4) && f < sec(52.6);

  const pose = (w: "tom" | "jess"): Pose => {
    const me = who === w, other = who && !me;
    const side = w === "tom" ? 1 : -1; // towards the other one
    const lookUp = up > 0.4;
    let emo = emoOf(w, f);
    if (quiet) emo = mixEmo(emo, E(0.1, 0, 0.85, 0.8, 0), seg(f, sec(50.5), sec(51.1)) * (1 - seg(f, sec(52.3), sec(52.7))));
    const gestures = w === "tom" ? [3, 8, 12, 15, 17] : [];
    const g = Math.max(0, ...gestures.map((n) => life(f, sec(AT[n - 1]), sec(AT[n - 1]) + LINES[n - 1].env.length + 6, 7, 10)));
    return {
      emo, open: openOf(w, f), blink: blinkAt(f, w === "tom" ? 17 : 61),
      gaze: w === "tom" && f > sec(11.5) && f < sec(12.5) ? [-0.5, -0.9] : lookUp ? [side * 0.5, -1] : [side * (other ? 0.9 : me ? 0.6 : 0.25) * (quiet ? 0 : 1), 0],
      turn: side * (lookUp ? 0.25 : other ? 0.75 : me ? 0.5 : 0.2) * (quiet ? 0.1 : 1),
      tilt: (lookUp ? -5 * side * 0.4 : 0) + Math.sin(f / 47 + (w === "tom" ? 0 : 2)) * 1.2 + (me ? Math.sin(f / 5) * 1.3 : 0) + (w === "tom" && sp === 13 ? 7 : 0),
      breathe: Math.sin(f / 19 + (w === "tom" ? 0 : 1.7)),
      arm: w === "jess" ? Math.max(arm, 0) : g * 0.8,
      show: w === "jess" ? life(f, sec(39.0), sec(40.9), 6, 6) : 0,
    };
  };

  const drop = 370 * up;
  const atTable = on(f, "table", 0);
  const duo = (
    <g>
      <Tom x={atTable ? 350 : 318} y={atTable ? 1760 : 1800} s={atTable ? 1.08 : 1.28} p={pose("tom")} />
      <Jess x={atTable ? 730 : 760} y={atTable ? 1760 : 1800} s={atTable ? 1.08 : 1.28} p={pose("jess")} />
    </g>
  );
  const open1 = fadeIn(f, "wide1");
  // the run for the bus
  const run = (f - sec(57.0)) / sec(1.7);
  const rp = Math.min(1, Math.max(0, run));
  const busX = kf(f, [[56.9, -520], [58.3, 590], [59.0, 590], [60.2, 1500]]);

  const screen = SCREENS.filter((x) => f >= sec(x.from) && f < sec(x.to)).pop();
  const grp = screen ? GROUPS[screen.g] : null;
  const gl = grp ? life(f, sec(grp[0]), sec(grp[1]), 10, 8) : 0;
  const gup = grp ? seg(f, sec(grp[0]), sec(grp[0]) + 12) : 0;

  return (
    <AbsoluteFill style={{ background: "#8FC6EA" }}>
      <Fonts />
      {/* music: "All I Need" by Northwestern (Uppbeat, Dami's licence). The song's own break falls under the sunset pause and its chorus lands on the run for the bus. */}
      <Sequence from={sec(1.3)}><Audio src={staticFile("audio/ny/music-all-i-need.mp3")} startFrom={sec(35.3)} volume={(fr) => { const g = fr + sec(1.3); let a = 0; for (let k = -7; k <= 7; k++) a += musicAt(g + k); return (a / 15) * Math.min(1, fr / 40) * (1 - seg(g, DUR - 45, DUR - 2)); }} /></Sequence>
      {/* sound: three places, and the small noises of the day. Levels are set in the files (public/audio/ny/mix). */}
      {([["waves", 0, 22.4, 1], ["waves", 21.6, 32, 0.3], ["terrace", 21.6, 32.1, 1], ["town", 31.5, 50.8, 1], ["waves", 50.2, 60.6, 0.85]] as [string, number, number, number][]).map(([n, a, b, v], i) => (
        <Sequence key={`amb${i}`} from={sec(a)} durationInFrames={sec(b - a)}><Audio src={staticFile(`audio/ny/mix/${n}.wav`)} loop volume={(fr) => 0.72 * v * Math.min(1, fr / 14) * Math.min(1, Math.max(0, (sec(b - a) - fr) / 16))} /></Sequence>
      ))}
      {([["jet", 10.6, 0.9], ["tap1", 14.22, 0.8], ["tap1", 16.97, 0.8], ["tap1", 19.47, 0.8], ["tap1", 27.97, 0.8], ["wheels", 31.9, 0.55], ["tap1", 34.12, 0.8], ["chime", 52.1, 0.85], ["run", 56.7, 0.55], ["bus", 56.3, 1]] as [string, number, number][]).map(([n, a, v], i) => (
        <Sequence key={`fx${i}`} from={sec(a)}><Audio src={staticFile(`audio/ny/mix/${n}.wav`)} volume={(fr) => 0.7 * v * (n === "bus" ? 1 - Math.min(1, Math.max(0, (fr - sec(3.6)) / sec(0.9))) : 1)} /></Sequence>
      ))}
      {LINES.map((l, i) => <Sequence key={i} from={sec(AT[i])} durationInFrames={l.env.length + 6}><Audio src={staticFile(l.file)} /></Sequence>)}
      {pearl ? <Sequence from={sec(59.9)}><Audio src={staticFile(pearl)} /></Sequence> : null}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {on(f, "wide1", 6) ? (() => {
          const z = kf(f, [[0, 1.15], [2.6, 1.75]]), wx = kf(f, [[0, 540], [2.6, 560]]), wy = kf(f, [[0, 900], [2.6, 1040]]);
          return (
            <Wide f={f} clock={clock} cam={`translate(${540 - wx * z} ${960 - wy * z}) scale(${z})`}>
              <MiniCase x={520} y={1052} fill={C.sun} /><MiniCase x={612} y={1054} fill={C.sea} />
              <Mini x={548} y={1050} s={1.8} light={lightAt(clock)} /><Mini x={584} y={1052} s={1.7} light={lightAt(clock)} flip />
            </Wide>
          );
        })() : null}

        {on(f, "beach", 6) || on(f, "gold", 6) ? (
          <g opacity={on(f, "gold", 6) ? fadeIn(f, "gold") : fadeIn(f, "beach")}>
            <g transform={`translate(0 ${-40 * up})`}>{on(f, "gold", 6) ? <PromBack f={f} warm={warm} /> : <BeachBack f={f} warm={warm} />}</g>
            <g transform={`translate(0 ${drop})`}>
              <Suitcase x={92} y={1900} s={1.15} fill={C.sun} tilt={-4} /><Suitcase x={1000} y={1910} s={1.1} fill={C.sea} tilt={5} />
              {duo}
            </g>
          </g>
        ) : null}

        {on(f, "table", 6) ? (
          <g opacity={fadeIn(f, "table")}>
            <g transform={`translate(0 ${-40 * up})`}><TerraceBack f={f} warm={warm} /></g>
            <g transform={`translate(0 ${drop})`}>
              <ChairWithCase x={84} fill={C.sun} f={f} /><ChairWithCase x={996} fill={C.sea} f={f} flip />
              {duo}
              <TableFront f={f} />
            </g>
          </g>
        ) : null}

        {on(f, "town", 6) ? (
          <g opacity={fadeIn(f, "town")}>
            <g transform={`translate(0 ${-40 * up})`}><TownBack f={f} warm={warm} /></g>
            <g transform={`translate(0 ${drop})`}>
              <Suitcase x={92} y={1900} s={1.15} fill={C.sun} tilt={-4 + Math.sin(f / 2.2) * 0.8 * (f < sec(36) ? 1 : 0)} /><Suitcase x={1000} y={1910} s={1.1} fill={C.sea} tilt={5} />
              {duo}
            </g>
          </g>
        ) : null}

        {on(f, "wide2", 6) ? (
          <g opacity={fadeIn(f, "wide2")}>
            {(() => {
              const z = kf(f, [[56.9, 1.9], [59.6, 1.6]]), wx = kf(f, [[56.9, 600], [58.4, 700], [59.6, 760]]), wy = 1390;
              const px = 430 + (800 - 430) * rp, py = 1300 + (1404 - 1300) * rp;
              const gone = seg(f, sec(58.75), sec(58.95));
              return (
                <Wide f={f} clock={clock} cam={`translate(${540 - wx * z} ${1000 - wy * z}) scale(${z})`}>
                  {busX > -510 && busX < 1490 ? <Bus x={busX} y={WORLD.road + 96} s={1.25} light={lightAt(clock)} /> : null}
                  <g opacity={1 - gone}>
                    <MiniCase x={px - 26} y={py + 2} fill={C.sun} /><MiniCase x={px + 22} y={py + 8} fill={C.sea} />
                    <Mini x={px} y={py} s={1.8} light={lightAt(clock)} walk={rp < 1 ? f / 1.5 : undefined} /><Mini x={px + 46} y={py + 6} s={1.7} light={lightAt(clock)} walk={rp < 1 ? f / 1.5 + 2 : undefined} />
                  </g>
                </Wide>
              );
            })()}
          </g>
        ) : null}
      </svg>

      {/* opening caption */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: life(f, 6, sec(2.75), 10, 8) * open1 }}>
        <Pill size={62}>Last day in Cyprus.</Pill>
        <div style={{ opacity: seg(f, 28, 38) }}><Pill size={62} dark>Flight tonight.</Pill></div>
      </div>

      {/* the phone, with the real page on it */}
      {screen ? (
        <>
          <Phone x={240} y={128 + 70 * (1 - gup)} w={600} h={1090} src={screen.src} head={screen.head} scroll={screen.scroll(f)} clock={hhmm(clock)} opacity={gl} scale={0.95 + 0.05 * gup}>
            {(k, top) => (
              <>
                {screen.ring ? <div style={{ position: "absolute", left: screen.ring[0] * k, top: top + screen.ring[1] * k, width: screen.ring[2] * k, height: screen.ring[3] * k, borderRadius: 18 * k, border: `6px solid ${C.sun}`, boxSizing: "border-box", opacity: seg(f, sec(screen.ring[4]), sec(screen.ring[4]) + 10), boxShadow: "0 0 0 6px rgba(232,133,12,.18)" }} /> : null}
                {screen.tap ? (() => { const a = sec(screen.tap[2]), p = (f - a) / 9; if (p < -0.4 || p > 1) return null; const q = Math.max(0, p); return <div style={{ position: "absolute", left: screen.tap[0] * k - 34, top: top + screen.tap[1] * k - 34, width: 68, height: 68, borderRadius: 34, background: "rgba(29,29,31,.28)", border: "3px solid rgba(255,255,255,.9)", transform: `scale(${0.7 + q * 0.9})`, opacity: p < 0 ? 0.9 : 1 - q }} />; })() : null}
              </>
            )}
          </Phone>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1178 + 70 * (1 - gup), display: "flex", justifyContent: "center", opacity: gl }}><Pill dark size={28}>{screen.label}<span style={{ color: C.sunNight, fontWeight: 600 }}>{"  ·  real page, today's data"}</span></Pill></div>
        </>
      ) : null}

      {/* bus or taxi, side by side */}
      {(() => {
        const o = life(f, sec(45.4), sec(47.4), 9, 8);
        if (o <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1268 + 12 * (1 - o), display: "flex", justifyContent: "center", gap: 16, opacity: o, fontFamily: FONT.display }}>
            {ep.fares.map((x: { k: string; v: string; n: string }, i: number) => (
              <div key={i} style={{ background: i ? C.paper : C.accent, color: i ? C.ink : "#FFFFFF", borderRadius: 30, padding: "18px 30px", minWidth: 330, boxShadow: "0 10px 30px rgba(10,20,40,.2)" }}>
                <div style={{ fontWeight: 600, fontSize: 30, opacity: 0.85 }}>{x.k}</div><div style={{ fontWeight: 800, fontSize: 60, letterSpacing: -1.5 }}>{x.v}</div><div style={{ fontWeight: 500, fontSize: 24, opacity: 0.8 }}>{x.n}</div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* the clock says go */}
      {(() => { const o = life(f, sec(52.3), sec(55.0), 8, 8); return o > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 400 - 16 * (1 - o), display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: o }}><Pill dark size={64}>16:10</Pill><Pill size={46}>Time to go. Airport bus 16:26.</Pill></div> : null; })()}

      {f < sec(SC.end[0]) + 4 ? <Sub f={f} up={up} /> : null}

      {/* end card: the line, the name */}
      {f >= sec(SC.end[0]) - 6 ? (() => {
        const a = sec(SC.end[0]), o = seg(f, a - 4, a + 6);
        const b = sec(SC.install[0]), inst = seg(f, b - 2, b + 9);
        const drop2 = interpolate(f, [b + 6, b + 16, b + 20, b + 24], [-520, 10, -8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <AbsoluteFill style={{ background: C.paper, opacity: o, fontFamily: FONT.display, color: C.ink }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", opacity: 1 - inst, transform: `translateY(${-30 * inst}px)` }}>
              <svg width={300} height={300} viewBox="56 60 400 400" style={{ display: "block", margin: "0 auto 40px" }}>
                <g transform={`translate(256 208) scale(${0.6 + 0.4 * seg(f, a + 3, a + 14)}) translate(-256 -208)`}><path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill={C.sun} /></g>
                <path d="M84 404 C 150 340, 200 470, 256 404 S 362 340, 428 404" fill="none" stroke={C.olive} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - seg(f, a + 10, a + 24)} />
              </svg>
              <div style={{ fontWeight: 800, fontSize: 84, letterSpacing: -3, lineHeight: 1.08, opacity: seg(f, a + 10, a + 20) }}>A little less planning.</div>
              <div style={{ fontWeight: 800, fontSize: 84, letterSpacing: -3, lineHeight: 1.08, color: C.sun, opacity: seg(f, a + 34, a + 44) }}>A little more Cyprus.</div>
              <div style={{ fontWeight: 700, fontSize: 56, letterSpacing: -1, marginTop: 44, opacity: seg(f, a + 50, a + 60) }}>welovecy.com</div>
            </div>
            {/* keep it on your phone */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: inst }}>
              <div style={{ fontWeight: 800, fontSize: 80, letterSpacing: -3 }}>Keep it on your phone.</div>
              <div style={{ fontWeight: 800, fontSize: 80, letterSpacing: -3, color: C.sun, opacity: seg(f, b + 30, b + 40) }}>It's free.</div>
              <div style={{ margin: "56px auto 0", width: 620, height: 600, borderRadius: 70, background: "linear-gradient(160deg,#8FC6EA,#F7C98F)", position: "relative", boxShadow: "0 30px 60px rgba(10,20,40,.2)", border: `10px solid ${C.ink}`, overflow: "hidden" }}>
                {Array.from({ length: 12 }, (_, i) => i === 5 ? null : <div key={i} style={{ position: "absolute", left: 50 + (i % 4) * 136, top: 60 + Math.floor(i / 4) * 170, width: 104, height: 104, borderRadius: 26, background: "rgba(255,255,255,.55)" }} />)}
                <div style={{ position: "absolute", left: 50 + 136, top: 60 + 170 + drop2, width: 104, textAlign: "center" }}>
                  <Img src={staticFile("capture/ny/icon.png")} style={{ width: 104, height: 104, borderRadius: 26, boxShadow: "0 10px 24px rgba(10,20,40,.3)", display: "block" }} />
                </div>
                <div style={{ position: "absolute", left: 136, width: 204, top: 60 + 170 + 112, textAlign: "center", fontFamily: FONT.body, fontWeight: 600, fontSize: 22, color: "#FFFFFF", opacity: seg(f, b + 22, b + 30), textShadow: "0 1px 4px rgba(0,0,0,.4)" }}>We Love Cyprus</div>
              </div>
              <div style={{ marginTop: 40, fontFamily: FONT.body, fontWeight: 600, fontSize: 40, color: C.ink, opacity: seg(f, b + 40, b + 50) }}>No download. Add to Home Screen.</div>
              <div style={{ marginTop: 10, fontWeight: 700, fontSize: 46, opacity: seg(f, b + 46, b + 56) }}>welovecy.com</div>
            </div>
            <div style={{ position: "absolute", left: 60, right: 60, bottom: 70, textAlign: "center", fontFamily: FONT.body, fontSize: 22, lineHeight: 1.45, color: C.muted, opacity: seg(f, a + 30, a + 40) }}>{ep.credit.split(" · ").map((c: string, i: number) => <div key={i}>{c}</div>)}</div>
          </AbsoluteFill>
        );
      })() : null}
      <span style={{ display: "none" }}>{t}</span>
    </AbsoluteFill>
  );
};
