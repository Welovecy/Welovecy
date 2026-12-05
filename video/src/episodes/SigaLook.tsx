import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, smooth } from "../kit/brand";
import { Camera, Layer } from "../kit/depth";
import { Bus, Frappe, Leaves, Roofline } from "../kit/street";
import { David, Maria, NEUTRAL, blinkAt, type Pose } from "../kit/duo";

export const LOOK_DUR = 300;
const ease = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });

/** Episode 2 look test: a café table on the avenue, a slow push in, focus moving from the frappé to the two of them, and the 102 pulling in behind. Placeholder street. */
export const SigaLook: React.FC = () => {
  const f = useCurrentFrame();
  const cam = { x: ease(f, 0, 300, -70, 60), y: ease(f, 0, 300, 20, -10), zoom: ease(f, 0, 300, 1, 1.14), focus: ease(f, 70, 110, 1, 2.2), soft: 5 };
  const br = Math.sin(f / 22);
  const talk = f > 120 && f < 200 ? Math.abs(Math.sin(f / 2.6)) * 0.7 : 0;
  const d: Pose = { emo: { ...NEUTRAL, brow: 0.5, tilt: f > 120 ? 0.2 : 0.7, smile: f > 210 ? 0.5 : -0.1, wide: 0.3 }, open: talk, blink: blinkAt(f, 0), gaze: [f > 205 ? 0.9 : -0.6, 0], turn: f > 205 ? 0.5 : -0.5, tilt: -2, breathe: br, arm: 0 };
  const m: Pose = { emo: { ...NEUTRAL, lid: 0.25, smile: 0.6 }, open: f > 205 && f < 250 ? Math.abs(Math.sin(f / 3)) * 0.5 : 0, blink: blinkAt(f, 40), gaze: [0.5, f > 150 ? 0.5 : 0], turn: 0.35, tilt: 3, breathe: Math.sin(f / 26 + 1), arm: ease(f, 150, 175, 0, 0.72), show: f > 172 ? 1 : 0 };
  const busX = ease(f, 180, 280, 1500, 250);
  return (
    <AbsoluteFill style={{ background: "#BFE0F2" }}>
      <Camera cam={cam}>
        <Layer d={20}><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8EC9EE" /><stop offset="1" stopColor="#E6F3F7" /></linearGradient></defs><rect x={-300} y={-300} width={1700} height={1500} fill="url(#sky)" /><circle cx={860} cy={260} r={70} fill="#FFF3C4" opacity={0.9} /></Layer>
        <Layer d={9}><Roofline y={900} /></Layer>
        <Layer d={5}>
          <rect x={-600} y={1000} width={2400} height={1000} fill="#D7D1C4" /><rect x={-600} y={1060} width={2400} height={230} fill="#6F7278" /><path d="M-600 1172 H1800" stroke="#F4F1E8" strokeWidth={8} strokeDasharray="70 60" />
          {/* bus stop */}
          <g transform="translate(120 760)"><rect x={0} y={0} width={10} height={260} fill="#5D6168" /><rect x={-34} y={-10} width={78} height={78} rx={10} fill={C.accent} /><text x={5} y={42} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={800} fontSize={30} fill="#fff">BUS</text></g>
          <Leaves x={900} y={820} s={1.5} fill="#5E7A3A" /><rect x={930} y={820} width={22} height={220} fill="#6B4F3A" />
          <Bus x={busX} y={832} s={1.0} kind="local" num="102" roll={busX * 1.2} />
          {/* long morning shadows */}
          <path d="M880 1040 l-260 70 l40 0 l250 -70 Z" fill="#000" opacity={0.12} />
        </Layer>
        <Layer d={2.2}>
          {/* terrace: awning post, rail, the two of them at the table */}
          <rect x={-300} y={1500} width={1700} height={700} fill="#E7DFCF" />
          <path d="M-300 150 H1400 V250 Q1300 290 1200 250 Q1100 290 1000 250 Q900 290 800 250 Q700 290 600 250 Q500 290 400 250 Q300 290 200 250 Q100 290 0 250 Q-100 290 -200 250 L-300 250 Z" fill="#C8553D" opacity={0.96} />
          <David x={330} y={1560} s={0.86} p={d} />
          <Maria x={780} y={1570} s={0.86} p={m} />
          <path d="M-300 1700 H1400 V2100 H-300 Z" fill="#F7F3EA" /><path d="M-300 1700 H1400" stroke={C.ink} strokeWidth={6} />
        </Layer>
        <Layer d={1}>
          <Frappe x={560} y={1860} s={1.15} level={0.55} /><Frappe x={230} y={1900} s={1.25} level={0.9} />
          <Leaves x={1060} y={1960} s={2.3} fill="#3F5C2E" /><Leaves x={-40} y={420} s={2} fill="#3F5C2E" />
        </Layer>
      </Camera>
      {/* soft light from the sun side and a little vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 85% 10%, rgba(255,236,190,.35), rgba(255,236,190,0) 60%), radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 62%, rgba(20,24,30,.28) 100%)" }} />
    </AbsoluteFill>
  );
};
