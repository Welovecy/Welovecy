import React from "react";
import { C } from "./brand";

type Expr = "neutral" | "worried" | "lost" | "curious" | "relieved" | "delighted" | "hot";
type P = { x?: number; y?: number; s?: number; ink?: string; fill?: string; hat?: string; expr?: Expr; pose?: "stand" | "phone" | "wave" | "hold"; walk?: number; screen?: string; glasses?: boolean; flip?: boolean; tilt?: number; children?: React.ReactNode };

/** A visitor: feet at (0,0), about 180 units tall. The hat is the only colour. Original character drawn in code. */
export const Person = ({ x = 0, y = 0, s = 1, ink = C.ink, fill = C.paper, hat = C.sun, expr = "neutral", pose = "stand", walk, screen, glasses, flip, tilt = 0, children }: P) => {
  const sw = 5;
  const headTilt = expr === "lost" ? -8 : tilt;
  const brimY = -176 + (expr === "hot" ? 5 : 0) - (expr === "delighted" ? 5 : 0);
  const ex = expr === "lost" ? 3 : 0;
  const leg = walk === undefined ? 0 : Math.sin(walk) * 14;
  const browL = expr === "curious" ? "M-12 -169 L-3 -172" : expr === "lost" ? "M-11 -167 L-3 -169" : expr === "worried" ? "M-12 -166 L-3 -169" : "M-12 -167 L-3 -167";
  const browR = expr === "worried" ? "M3 -169 L12 -166" : expr === "curious" ? "M3 -166 L12 -166" : "M3 -167 L12 -167";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M-7 -80 L${-13 + leg} 0`} /><path d={`M7 -80 L${13 - leg} 0`} />
      <path d="M-15 -140 Q0 -146 15 -140 L9 -80 Q0 -77 -9 -80 Z" fill={fill} />
      {pose === "phone" ? (<>
        <path d="M-13 -134 L-26 -96" /><path d="M13 -134 L24 -112 L10 -118" />
        <rect x={-2} y={-138} width={17} height={27} rx={4} fill={screen ?? fill} strokeWidth={sw * 0.8} transform="rotate(-12 6 -124)" />
      </>) : pose === "wave" ? (<><path d="M-13 -134 L-26 -96" /><path d="M13 -134 L30 -160 L34 -178" /></>)
        : pose === "hold" ? (<><path d="M-13 -134 L-22 -100 L-6 -96" /><path d="M13 -134 L22 -100 L6 -96" /></>)
        : (<><path d={`M-13 -134 L${-26 - leg * 0.4} -96`} /><path d={`M13 -134 L${26 + leg * 0.4} -96`} /></>)}
      <g transform={`rotate(${headTilt} 0 -160)`}>
        <circle cx={0} cy={-160} r={20} fill={fill} />
        {expr === "relieved" ? (<><path d="M-11 -159 q4 -4 8 0" /><path d="M3 -159 q4 -4 8 0" /></>)
          : (<><circle cx={-7 + ex} cy={-159} r={2.6} fill={ink} stroke="none" /><circle cx={7 + ex} cy={-159} r={2.6} fill={ink} stroke="none" /></>)}
        <path d={browL} strokeWidth={sw * 0.7} /><path d={browR} strokeWidth={sw * 0.7} />
        {expr === "delighted" || expr === "relieved" ? <path d="M-6 -150 q6 6 12 0" /> : null}
        {glasses ? <g strokeWidth={sw * 0.5}><circle cx={-7} cy={-159} r={5.5} /><circle cx={7} cy={-159} r={5.5} /><path d="M-1.5 -159 L1.5 -159" /></g> : null}
        {hat === "none" ? null : (
          <g transform={`translate(0 ${brimY})`}>
            <path d="M-16 0 Q-16 -18 0 -18 Q16 -18 16 0 Z" fill={hat} strokeWidth={sw * 0.7} />
            <ellipse cx={0} cy={0} rx={34} ry={6} fill={hat} strokeWidth={sw * 0.7} />
          </g>
        )}
      </g>
      {children}
    </g>
  );
};

export const Child = ({ x = 0, y = 0, s = 1, ink = C.ink, fill = C.paper, cough = 0, walk }: { x?: number; y?: number; s?: number; ink?: string; fill?: string; cough?: number; walk?: number }) => {
  const leg = walk === undefined ? 0 : Math.sin(walk) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M-5 -46 L${-9 + leg} 0`} /><path d={`M5 -46 L${9 - leg} 0`} />
      <path d="M-11 -80 Q0 -84 11 -80 L7 -46 Q0 -44 -7 -46 Z" fill={fill} />
      <path d="M-10 -76 L-20 -54" /><path d="M10 -76 L20 -54" />
      <circle cx={0} cy={-98} r={17} fill={fill} />
      <circle cx={-6} cy={-97} r={2.3} fill={ink} stroke="none" /><circle cx={6} cy={-97} r={2.3} fill={ink} stroke="none" />
      <path d="M-11 -106 L-3 -104" strokeWidth={3} /><path d="M3 -104 L11 -106" strokeWidth={3} />
      {cough > 0 ? <g opacity={cough} strokeWidth={3}><path d="M22 -104 l10 -4" /><path d="M22 -97 l12 0" /><path d="M22 -90 l10 4" /></g> : null}
    </g>
  );
};

/** The street cat. Hidden in every episode. */
export const Cat = ({ x = 0, y = 0, s = 1, ink = C.ink, blink = false, tail = 0 }: { x?: number; y?: number; s?: number; ink?: string; blink?: boolean; tail?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M-22 0 Q-26 -22 -10 -26 L-6 -34 L-1 -26 L6 -26 L10 -34 L13 -24 Q20 -16 16 -6 Q30 -6 ${34 + tail} ${-22 + tail * 0.5}`} />
    <path d="M-22 0 L16 0" />
    {blink ? <><path d="M-2 -19 L2 -19" /><path d="M6 -19 L10 -19" /></> : <><circle cx={0} cy={-19} r={1.6} fill={ink} stroke="none" /><circle cx={8} cy={-19} r={1.6} fill={ink} stroke="none" /></>}
  </g>
);

/** Aphrodite in the drawing: a breathing sun disc. She never gets a drawn body. */
export const Orb = ({ x = 0, y = 0, s = 1, color = C.sun, breathe = 0 }: { x?: number; y?: number; s?: number; color?: string; breathe?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30 + 4 * breathe} fill={color} opacity={0.18} />
    <circle r={21} fill={color} />
    <circle r={21} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={2} />
  </g>
);
