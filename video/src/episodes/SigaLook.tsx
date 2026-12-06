import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, smooth } from "../kit/brand";
import { Camera, Layer } from "../kit/depth";
import { Bus, Frappe } from "../kit/street";
import { PlatonFront, Bambina, FarStreet, Neighbours, NearSide, Pergola, Planter, Posts, Road, Sky, Sofa, StopPylon } from "../kit/platon";
import { David, Maria, NEUTRAL, blinkAt, type Pose } from "../kit/duo";

export const LOOK_DUR = 300;
const ease = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });

/** Episode 2 look test: a café table on the avenue, a slow push in, focus moving from the frappé to the two of them, and the 102 pulling in behind. Placeholder street. */
export const SigaLook: React.FC = () => {
  const f = useCurrentFrame();
  const cam = { x: ease(f, 0, 300, -60, 50), y: ease(f, 0, 300, 60, 10), zoom: ease(f, 0, 300, 1, 1.12), focus: f < 150 ? ease(f, 70, 110, 1, 2.2) : ease(f, 190, 230, 2.2, 5.6), soft: 4.2 };
  const br = Math.sin(f / 22);
  const talk = f > 120 && f < 200 ? Math.abs(Math.sin(f / 2.6)) * 0.7 : 0;
  const d: Pose = { emo: { ...NEUTRAL, brow: 0.5, tilt: f > 120 ? 0.2 : 0.7, smile: f > 210 ? 0.5 : -0.1, wide: 0.3 }, open: talk, blink: blinkAt(f, 0), gaze: [f > 205 ? 0.9 : -0.6, 0], turn: f > 205 ? 0.5 : -0.5, tilt: -2, breathe: br, arm: 0 };
  const m: Pose = { emo: { ...NEUTRAL, lid: 0.25, smile: 0.6 }, open: f > 205 && f < 250 ? Math.abs(Math.sin(f / 3)) * 0.5 : 0, blink: blinkAt(f, 40), gaze: [0.5, f > 150 ? 0.5 : 0], turn: 0.35, tilt: 3, breathe: Math.sin(f / 26 + 1), arm: ease(f, 150, 175, 0, 0.72), show: f > 172 ? 1 : 0 };
  const busX = ease(f, 165, 288, -1300, -40);
  return (
    <AbsoluteFill style={{ background: "#A9D2F2" }}>
      <Camera cam={cam}>
        <Layer d={20}><Sky /></Layer>
        <Layer d={10}><FarStreet /></Layer>
        <Layer d={6.5}><Neighbours /><Bambina /><StopPylon x={640} />
          <path d="M610 1002 l-250 44 h60 l250 -44 Z" fill="#000" opacity={0.14} />
        </Layer>
        <Layer d={5.2}>
          <Road />
          <Bus x={busX} y={800} s={1.02} kind="coach" num="711" roll={busX * 1.1} />
        </Layer>
        <Layer d={3.6}><NearSide /></Layer>
        <Layer d={2.2}>
          <Sofa y={1540} /><Posts />
          <Planter x={130} y={1486} s={1.05} pink /><Planter x={960} y={1486} s={0.95} />
          <David x={262} y={1590} s={0.92} p={d} />
          <Maria x={836} y={1600} s={0.92} p={m} />
          <rect x={300} y={1760} width={480} height={30} rx={8} fill="#9A9FA6" stroke={C.ink} strokeWidth={6} /><rect x={330} y={1790} width={30} height={200} fill="#2B2E34" /><rect x={720} y={1790} width={30} height={200} fill="#2B2E34" />
          <Frappe x={470} y={1762} s={0.62} level={0.5} /><Frappe x={620} y={1762} s={0.62} level={0.85} />
          {/* sun through the open side: a warm wedge across the floor and the table */}
          <path d="M1100 1480 L420 1920 H1100 Z" fill="#FFE2A6" opacity={0.16} />
        </Layer>
        <Layer d={1.5}><Pergola f={f} /></Layer>
        <Layer d={1}>
          <Planter x={-30} y={2010} s={2.1} pink /><Planter x={1110} y={2030} s={2.2} />
        </Layer>
      </Camera>
      {/* soft light from the sun side and a little vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 85% 10%, rgba(255,232,180,.42), rgba(255,236,190,0) 62%), radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 62%, rgba(20,24,30,.28) 100%)" }} />
    </AbsoluteFill>
  );
};

export const LOOKB_DUR = 210;
/** The other view: standing at the stop outside Bambina, Platon across the road, the 711 arriving in the near lane from the right. */
export const SigaLookB: React.FC = () => {
  const f = useCurrentFrame();
  const cam = { x: ease(f, 0, 210, 50, -50), y: ease(f, 0, 210, 10, -14), zoom: ease(f, 0, 210, 1, 1.1), focus: f < 120 ? 6 : ease(f, 120, 150, 6, 2.2), soft: 4 };
  const d: Pose = { emo: { ...NEUTRAL, brow: 0.4, wide: 0.4, smile: f > 130 ? 0.6 : 0 }, open: f > 130 && f < 175 ? Math.abs(Math.sin(f / 2.7)) * 0.6 : 0, blink: blinkAt(f, 10), gaze: [f > 110 ? 0.9 : 0.2, 0], turn: f > 110 ? 0.6 : 0.1, tilt: -2, breathe: Math.sin(f / 22), arm: 0 };
  const m: Pose = { emo: { ...NEUTRAL, lid: 0.25, smile: 0.7 }, open: 0, blink: blinkAt(f, 50), gaze: [0.6, 0], turn: 0.4, tilt: 3, breathe: Math.sin(f / 26 + 1), arm: 0.2 };
  const busX = ease(f, 96, 205, 2400, 1180);
  return (
    <AbsoluteFill style={{ background: "#A9D2F2" }}>
      <Camera cam={cam}>
        <Layer d={20}><Sky /></Layer>
        <Layer d={7}><PlatonFront x={300} y={1010} /></Layer>
        <Layer d={6}><g transform="translate(0 -280)"><NearSide /></g></Layer>
        <Layer d={4.6}><g transform="translate(0 140)"><Road /></g></Layer>
        <Layer d={2.9}><Bus x={busX} y={1050} s={1.7} kind="coach" num="711" roll={-busX} flip /></Layer>
        <Layer d={2.2}>
          <rect x={-500} y={1440} width={2100} height={700} fill="#D5D0C4" />{Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M${-500 + i * 110} 1440 l-90 700`} stroke="#BDB8AC" strokeWidth={4} />)}
          <rect x={-500} y={1440} width={2100} height={40} fill="#5A4636" /><path d="M-500 1460 H1600" stroke="#2F241B" strokeWidth={6} strokeDasharray="10 14" />
          <rect x={-500} y={1560} width={2100} height={54} fill="#E2BF55" />
          <David x={470} y={1720} s={0.9} p={d} />
          <Maria x={850} y={1730} s={0.9} p={m} />
        </Layer>
        <Layer d={1.3}><StopPylon x={-210} y={1980} s={2.5} /></Layer>
      </Camera>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 10% 8%, rgba(255,232,180,.4), rgba(255,236,190,0) 60%), radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 62%, rgba(20,24,30,.28) 100%)" }} />
    </AbsoluteFill>
  );
};
