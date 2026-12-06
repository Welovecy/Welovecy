import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, smooth } from "../kit/brand";
import { Camera, Layer } from "../kit/depth";
import { Bus, Frappe } from "../kit/street";
import { Bambina, FarStreet, Neighbours, NearSide, Pergola, Planter, Posts, Road, Sky, Sofa, StopPylon } from "../kit/platon";
import { David, Maria, NEUTRAL, blinkAt, type Pose } from "../kit/duo";

export const LOOK_DUR = 300;
const ease = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });

/** Episode 2 look test: a café table on the avenue, a slow push in, focus moving from the frappé to the two of them, and the 102 pulling in behind. Placeholder street. */
export const SigaLook: React.FC = () => {
  const f = useCurrentFrame();
  const cam = { x: ease(f, 0, 300, -60, 50), y: ease(f, 0, 300, 30, -30), zoom: ease(f, 0, 300, 1, 1.12), focus: f < 150 ? ease(f, 70, 110, 1, 2.2) : ease(f, 190, 230, 2.2, 5.6), soft: 4.2 };
  const br = Math.sin(f / 22);
  const talk = f > 120 && f < 200 ? Math.abs(Math.sin(f / 2.6)) * 0.7 : 0;
  const d: Pose = { emo: { ...NEUTRAL, brow: 0.5, tilt: f > 120 ? 0.2 : 0.7, smile: f > 210 ? 0.5 : -0.1, wide: 0.3 }, open: talk, blink: blinkAt(f, 0), gaze: [f > 205 ? 0.9 : -0.6, 0], turn: f > 205 ? 0.5 : -0.5, tilt: -2, breathe: br, arm: 0 };
  const m: Pose = { emo: { ...NEUTRAL, lid: 0.25, smile: 0.6 }, open: f > 205 && f < 250 ? Math.abs(Math.sin(f / 3)) * 0.5 : 0, blink: blinkAt(f, 40), gaze: [0.5, f > 150 ? 0.5 : 0], turn: 0.35, tilt: 3, breathe: Math.sin(f / 26 + 1), arm: ease(f, 150, 175, 0, 0.72), show: f > 172 ? 1 : 0 };
  const busX = ease(f, 165, 285, -1100, 150);
  return (
    <AbsoluteFill style={{ background: "#A9D2F2" }}>
      <Camera cam={cam}>
        <Layer d={20}><Sky /></Layer>
        <Layer d={10}><FarStreet /></Layer>
        <Layer d={6.5}><Neighbours /><Bambina /><StopPylon x={600} /></Layer>
        <Layer d={5.2}>
          <Road />
          <Bus x={busX} y={872} s={0.74} kind="coach" num="711" roll={busX * 1.3} />
        </Layer>
        <Layer d={3.6}><NearSide /></Layer>
        <Layer d={2.2}>
          <Sofa /><Posts />
          <Planter x={190} y={1500} s={1.1} pink /><Planter x={900} y={1500} s={1} />
          <David x={330} y={1640} s={0.86} p={d} />
          <Maria x={780} y={1650} s={0.86} p={m} />
          <rect x={250} y={1790} width={600} height={34} rx={8} fill="#8A8F96" stroke={C.ink} strokeWidth={6} /><rect x={250} y={1824} width={600} height={300} fill="#2B2E34" />
        </Layer>
        <Layer d={1.5}><Pergola f={f} /></Layer>
        <Layer d={1}>
          <Frappe x={470} y={1810} s={0.8} level={0.55} /><Frappe x={650} y={1816} s={0.8} level={0.9} />
          <Planter x={-10} y={1960} s={2.1} pink /><Planter x={1090} y={1990} s={2.2} />
        </Layer>
      </Camera>
      {/* soft light from the sun side and a little vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 85% 10%, rgba(255,236,190,.35), rgba(255,236,190,0) 60%), radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 62%, rgba(20,24,30,.28) 100%)" }} />
    </AbsoluteFill>
  );
};
