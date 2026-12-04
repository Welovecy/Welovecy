import React from "react";
import { C } from "./brand";

/** How a face is set: brow height, brow tilt (worry is positive), lid drop, smile and how wide the eyes are. */
export type Emo = { brow: number; tilt: number; lid: number; smile: number; wide: number };
export const NEUTRAL: Emo = { brow: 0, tilt: 0, lid: 0, smile: 0.2, wide: 0 };
export const mixEmo = (a: Emo, b: Emo, t: number): Emo => ({ brow: a.brow + (b.brow - a.brow) * t, tilt: a.tilt + (b.tilt - a.tilt) * t, lid: a.lid + (b.lid - a.lid) * t, smile: a.smile + (b.smile - a.smile) * t, wide: a.wide + (b.wide - a.wide) * t });

export type Pose = {
  emo: Emo; /** 0 closed to 1 wide open, from the voice */ open: number; /** 0 open to 1 shut */ blink: number;
  gaze: [number, number]; /** -1 looks left, 1 looks right */ turn: number; tilt: number; breathe: number; /** 0 arm down, 1 raised */ arm: number; /** Jess only: the phone faces out */ show?: number;
};

const INK = C.ink;
const SW = 6;

/** Blink value for a frame: two unequal cycles so it never looks mechanical. */
export const blinkAt = (f: number, off: number) => {
  const tri = (m: number) => { const x = (f + off) % m; return x < 5 ? 1 - Math.abs(x - 2) / 2.5 : 0; };
  return Math.max(tri(113), tri(271));
};

const Face = ({ p, skin, lash }: { p: Pose; skin: string; lash?: boolean }) => {
  const { emo, open, blink, gaze, turn } = p;
  const fx = turn * 16;
  const eo = Math.max(0, (1 - blink) * (1 - 0.82 * emo.lid) * (1 + 0.18 * emo.wide));
  const by = -40 - emo.brow * 9;
  const sm = emo.smile, o = open;
  const w = 25 + 9 * Math.max(sm, 0) - 6 * o;
  const mx = turn * 11, my = 46;
  return (
    <g>
      {/* cheeks */}
      <circle cx={-48 + fx} cy={22} r={17} fill="#E98B6E" opacity={0.2 + 0.12 * Math.max(sm, 0)} stroke="none" />
      <circle cx={48 + fx} cy={22} r={17} fill="#E98B6E" opacity={0.2 + 0.12 * Math.max(sm, 0)} stroke="none" />
      {[-1, 1].map((sg) => {
        const ex = sg * 31 + fx, ey = -8;
        return (
          <g key={sg}>
            {eo < 0.18 ? <path d={`M${ex - 13} ${ey + 2} Q${ex} ${ey + 8} ${ex + 13} ${ey + 2}`} fill="none" strokeWidth={SW * 0.8} />
              : (<>
                <ellipse cx={ex} cy={ey} rx={13} ry={13 * eo} fill="#FFFFFF" strokeWidth={SW * 0.6} />
                <circle cx={ex + gaze[0] * 5.5} cy={ey + gaze[1] * 4 * eo} r={Math.min(7, 12 * eo)} fill={INK} stroke="none" />
                <circle cx={ex + gaze[0] * 5.5 + 2.4} cy={ey + gaze[1] * 4 * eo - 2.6} r={2} fill="#FFFFFF" stroke="none" />
                {lash ? <path d={`M${ex + sg * 12} ${ey - 9 * eo} l${sg * 7} -5`} strokeWidth={SW * 0.6} /> : null}
              </>)}
            <path d={`M${ex + sg * 16} ${by + 4 + emo.tilt * 5} Q${ex} ${by - 5 - emo.brow * 2} ${ex - sg * 15} ${by - emo.tilt * 8}`} fill="none" strokeWidth={SW * 0.9} />
          </g>
        );
      })}
      <path d={`M${fx * 1.2 + 2} 6 q${7 + turn * 3} 12 -3 16`} fill="none" strokeWidth={SW * 0.7} />
      {o < 0.1
        ? <path d={`M${mx - w} ${my - sm * 3} Q${mx} ${my + sm * 15} ${mx + w} ${my - sm * 3}`} fill="none" />
        : (<g>
          <path d={`M${mx - w} ${my - sm * 3} Q${mx} ${my - 7 * o - 1} ${mx + w} ${my - sm * 3} Q${mx} ${my + o * 40 + sm * 9 + 5} ${mx - w} ${my - sm * 3} Z`} fill="#55201D" />
          {o > 0.45 ? <ellipse cx={mx} cy={my + o * 15 + sm * 3 + 1} rx={w * 0.45} ry={o * 6} fill="#D0605A" stroke="none" /> : null}
          <path d={`M${mx - w * 0.6} ${my - sm * 1.5 + 0.5} Q${mx} ${my - 4 * o + 2} ${mx + w * 0.6} ${my - sm * 1.5 + 0.5}`} stroke="#FFFFFF" strokeWidth={5} fill="none" />
        </g>)}
    </g>
  );
};

const Sleeve = ({ d, fill, w = 62 }: { d: string; fill: string; w?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + SW * 2} /><path d={d} stroke={fill} strokeWidth={w} /></g>
);

/** Tom: around forty, a worrier. Waist-up, shoulders at y = -330, head centre at (0, -470). Drawn in code, an original character. */
export const Tom = ({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: Pose }) => {
  const skin = "#F0C7A4", shirt = C.olive, tee = "#F7F3EA", hair = "#4A3526";
  const b = p.breathe * 4;
  const a = p.arm;
  const hx = -205 - 20 * a, hy = 250 - 450 * a;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M-178 ${-246 - b} Q-176 ${-326 - b} -62 ${-342 - b} L62 ${-342 - b} Q176 ${-326 - b} 178 ${-246 - b} L196 420 L-196 420 Z`} fill={shirt} />
      <path d={`M-46 ${-342 - b} L0 ${-250 - b} L46 ${-342 - b} Z`} fill={tee} />
      <path d={`M-62 ${-342 - b} L-22 ${-196 - b} L0 ${-250 - b} M62 ${-342 - b} L22 ${-196 - b} L0 ${-250 - b}`} fill="none" />
      <path d={`M0 ${-196 - b} L0 420`} fill="none" strokeWidth={SW * 0.7} opacity={0.6} />
      {/* the arm that does the talking */}
      <Sleeve d={`M-160 ${-250 - b} Q${-215 - 30 * a} ${-40 - 60 * a} ${hx} ${hy + 40}`} fill={shirt} />
      <g transform={`translate(${hx} ${hy}) rotate(${-20 * a})`}><ellipse cx={0} cy={0} rx={30} ry={34} fill={skin} /><path d="M-14 -30 L-18 -52 M-2 -33 L-3 -58 M10 -31 L13 -54 M22 -22 L32 -40" fill="none" strokeWidth={13} stroke={INK} /><path d="M-14 -30 L-18 -52 M-2 -33 L-3 -58 M10 -31 L13 -54 M22 -22 L32 -40" fill="none" strokeWidth={8} stroke={skin} /></g>
      <rect x={-30} y={-400} width={60} height={70} rx={20} fill={skin} />
      <g transform={`translate(${p.turn * 10} ${-470 - b * 0.7 - p.open * 3}) rotate(${p.tilt})`}>
        <ellipse cx={-90} cy={4} rx={13} ry={19} fill={skin} /><ellipse cx={90} cy={4} rx={13} ry={19} fill={skin} />
        <path d="M-88 -4 Q-92 -96 0 -98 Q92 -96 88 -4 Q88 70 40 92 Q0 104 -40 92 Q-88 70 -88 -4 Z" fill={skin} />
        {/* stubble and hair */}
        <path d="M-80 30 Q-70 84 -36 92 Q0 102 36 92 Q70 84 80 30 Q60 70 0 74 Q-60 70 -80 30 Z" fill={hair} opacity={0.14} stroke="none" />
        <path d={`M-90 -14 Q-98 -112 0 -116 Q98 -112 90 -14 Q84 -52 ${52 + p.turn * 8} -66 Q${10 + p.turn * 10} -50 ${-40 + p.turn * 8} -70 Q-80 -56 -90 -14 Z`} fill={hair} />
        <Face p={p} skin={skin} />
      </g>
    </g>
  );
};

/** Jess: late thirties, dry and unhurried. She holds the phone. */
export const Jess = ({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: Pose }) => {
  const skin = "#F4D3B6", top = C.sea, cardi = "#F4E7CF", hair = "#8A4A2B";
  const b = p.breathe * 4;
  const a = p.arm, show = p.show ?? 0;
  const hx = -150 + 20 * a, hy = 260 - 420 * a;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
      {/* hair behind */}
      <path d={`M${-104 + p.turn * 8} ${-500 - b} Q-128 -380 ${-112 + Math.sin(p.breathe * 1.3) * 3} ${-292 - b} L${112 + Math.sin(p.breathe * 1.3) * 3} ${-292 - b} Q128 -380 ${104 + p.turn * 8} ${-500 - b} Z`} fill={hair} />
      <path d={`M-160 ${-240 - b} Q-158 ${-318 - b} -58 ${-338 - b} L58 ${-338 - b} Q158 ${-318 - b} 160 ${-240 - b} L176 420 L-176 420 Z`} fill={cardi} />
      <path d={`M-52 ${-338 - b} Q0 ${-250 - b} 52 ${-338 - b} L40 420 L-40 420 Z`} fill={top} />
      <path d={`M-58 ${-338 - b} Q-30 -180 -44 420 M58 ${-338 - b} Q30 -180 44 420`} fill="none" />
      <Sleeve d={`M-142 ${-244 - b} Q${-196 + 20 * a} ${-30 - 40 * a} ${hx} ${hy + 44}`} fill={cardi} w={56} />
      <g transform={`translate(${hx} ${hy}) rotate(${-8 + 6 * show})`}>
        {/* the phone in her hand: its back to us, or turned to show the orb */}
        <rect x={-34} y={-104} width={68} height={128} rx={13} fill={show > 0.5 ? C.paper : "#1E2126"} />
        {show > 0.5 ? <g stroke="none"><circle cx={0} cy={-46} r={17} fill={C.sun} /><circle cx={0} cy={-46} r={25} fill={C.sun} opacity={0.25} /><rect x={-20} y={-12} width={40} height={6} rx={3} fill={C.line} /><rect x={-20} y={0} width={28} height={6} rx={3} fill={C.line} /></g>
          : <g stroke="none"><circle cx={-16} cy={-86} r={6} fill="#3A3F47" /><circle cx={-16} cy={-70} r={6} fill="#3A3F47" /></g>}
        <ellipse cx={-4} cy={10} rx={30} ry={24} fill={skin} />
        <path d="M-30 -14 L-40 -34 M24 -6 L38 -22" fill="none" strokeWidth={13} stroke={INK} /><path d="M-30 -14 L-40 -34 M24 -6 L38 -22" fill="none" strokeWidth={8} stroke={skin} />
      </g>
      <rect x={-26} y={-396} width={52} height={66} rx={18} fill={skin} />
      <g transform={`translate(${p.turn * 10} ${-470 - b * 0.7 - p.open * 3}) rotate(${p.tilt})`}>
        <path d="M-84 -4 Q-88 -94 0 -96 Q88 -94 84 -4 Q82 64 38 88 Q0 100 -38 88 Q-82 64 -84 -4 Z" fill={skin} />
        {/* fringe, swept to one side */}
        <path d={`M-90 2 Q-104 -112 0 -116 Q104 -112 90 2 Q88 -40 ${60 + p.turn * 8} -62 Q${20 + p.turn * 10} -92 ${-30 + p.turn * 10} -56 Q-70 -40 -90 2 Z`} fill={hair} />
        {/* sunglasses pushed up */}
        <g transform="translate(0 -92)"><rect x={-58} y={-16} width={48} height={30} rx={13} fill="#2A2D33" /><rect x={10} y={-16} width={48} height={30} rx={13} fill="#2A2D33" /><path d="M-10 -4 L10 -4" fill="none" /><path d="M-46 -8 l14 0 M22 -8 l14 0" stroke="#FFFFFF" strokeWidth={4} opacity={0.5} fill="none" /></g>
        <Face p={p} skin={skin} lash />
      </g>
    </g>
  );
};

/** A wheeled suitcase, handle up. Origin at the wheels. */
export const Suitcase = ({ x, y, s = 1, fill, tilt = 0 }: { x: number; y: number; s?: number; fill: string; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-34 -250 L-34 -330 L34 -330 L34 -250" fill="none" />
    <rect x={-80} y={-250} width={160} height={236} rx={24} fill={fill} />
    <path d="M-40 -250 L-40 -14 M40 -250 L40 -14" fill="none" opacity={0.45} />
    <rect x={-22} y={-262} width={44} height={16} rx={8} fill={INK} />
    <circle cx={-52} cy={-4} r={12} fill={INK} /><circle cx={52} cy={-4} r={12} fill={INK} />
  </g>
);
