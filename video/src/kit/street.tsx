import React from "react";
import { C } from "./brand";

const INK = C.ink;
/** A Cypriot town roofline: flat roofs, water tanks and solar panels, the odd church dome. Placeholder until the real street is photographed. */
export const Roofline = ({ y = 760, tint = "#E9E2D3" }: { y?: number; tint?: string }) => (
  <g stroke="none">
    {[[-80, 300, 250], [200, 240, 330], [420, 330, 210], [730, 260, 300], [960, 300, 240]].map(([x, w, h], i) => (
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h + 400} fill={i % 2 ? "#F1EBDD" : tint} />
        {Array.from({ length: Math.floor(w / 70) }).map((_, j) => <rect key={j} x={x + 20 + j * 70} y={y - h + 46} width={34} height={46} rx={3} fill="#9FB4BF" opacity={0.7} />)}
        {Array.from({ length: Math.floor(w / 70) }).map((_, j) => <rect key={j} x={x + 20 + j * 70} y={y - h + 130} width={34} height={46} rx={3} fill="#9FB4BF" opacity={0.55} />)}
        {/* tank and panel */}
        <rect x={x + w * 0.2} y={y - h - 34} width={46} height={30} rx={13} fill="#D9D5CC" /><path d={`M${x + w * 0.2 + 56} ${y - h - 4} l40 -26 l14 0 l-40 26 Z`} fill="#4F6C86" />
      </g>
    ))}
    <g transform={`translate(640 ${y - 330})`}><rect x={-46} y={0} width={92} height={120} fill="#F4EEDF" /><path d="M-52 4 Q0 -74 52 4 Z" fill="#C9743F" /><rect x={-3} y={-92} width={6} height={30} fill="#8A8377" /><rect x={-12} y={-82} width={24} height={6} fill="#8A8377" /></g>
  </g>
);

/**
 * The blue OSEA bus of Famagusta district, side on, about 760 wide, nose to the right. `coach` is the Irizar coach
 * that runs the 711 to Larnaca (raked nose, one door at the front); otherwise the low-floor town bus. Wheels turn with `roll`.
 */
export const Bus = ({ x, y, s = 1, kind, num, roll = 0, flip = false }: { x: number; y: number; s?: number; kind: "coach" | "local" | "intercity"; num: string; roll?: number; flip?: boolean }) => {
  const body = kind === "intercity" ? "#2E8B57" : "#2F7BD0", dark = kind === "intercity" ? "#1F6B41" : "#1E5FA8";
  const wheel = (cx: number) => (<g transform={`translate(${cx} 208)`}><circle r={46} fill="#24262B" stroke={INK} strokeWidth={6} /><circle r={21} fill="#B9BDC4" stroke={INK} strokeWidth={4} /><g transform={`rotate(${roll})`} stroke={INK} strokeWidth={4}><path d="M-21 0 L21 0 M0 -21 L0 21" /></g></g>);
  const coach = kind !== "local";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round">
      <ellipse cx={380} cy={258} rx={392} ry={15} fill="#000" opacity={0.18} />
      {coach
        ? <><path d="M150 -26 H520 Q540 -26 546 -8 H130 Q134 -26 150 -26 Z" fill={body} stroke={INK} strokeWidth={5} />
            <path d="M30 -8 L620 -8 Q700 -8 734 60 L764 150 Q770 208 740 208 L18 208 Q0 208 0 188 L0 22 Q0 -8 30 -8 Z" fill={body} stroke={INK} strokeWidth={6} /></>
        : <path d="M26 0 L716 0 Q760 0 760 44 L760 190 Q760 208 742 208 L18 208 Q0 208 0 190 L0 26 Q0 0 26 0 Z" fill={body} stroke={INK} strokeWidth={6} />}
      <path d="M0 150 H764 V190 Q764 208 742 208 H18 Q0 208 0 190 Z" fill={dark} opacity={0.55} />
      {coach
        ? <><path d="M22 14 H604 L612 118 H22 Z" fill="#18222B" stroke={INK} strokeWidth={5} />{[130, 240, 350, 460].map((wx) => <path key={wx} d={`M${wx} 14 V118`} stroke="#33424D" strokeWidth={4} />)}
            <path d="M30 22 H590 L560 60 H60 Z" fill="#fff" opacity={0.07} />
            <path d="M620 8 H640 Q700 8 728 62 L752 138 H628 Z" fill="#BFE0EE" stroke={INK} strokeWidth={5} /><path d="M640 20 Q690 22 712 66 L650 66 Z" fill="#fff" opacity={0.35} />
            <rect x={556} y={14} width={58} height={188} rx={6} fill={body} stroke={INK} strokeWidth={5} /><rect x={564} y={24} width={42} height={94} rx={4} fill="#18222B" /><path d="M585 24 V202" stroke={INK} strokeWidth={3} />
            <path d="M712 6 q40 0 46 46 v26" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M712 6 q40 0 46 46 v26" stroke={body} strokeWidth={10} fill="none" strokeLinecap="round" /><rect x={746} y={70} width={24} height={34} rx={8} fill={body} stroke={INK} strokeWidth={4} />
            <path d="M90 208 a62 62 0 0 1 120 0 M540 208 a62 62 0 0 1 120 0" fill="#14181D" stroke={INK} strokeWidth={5} />
            {[250, 330, 410].map((lx) => <rect key={lx} x={lx} y={164} width={64} height={30} rx={4} fill="none" stroke={dark} strokeWidth={4} opacity={0.8} />)}</>
        : <><path d="M26 20 H640 V118 H26 Z" fill="#1F2A33" stroke={INK} strokeWidth={5} />{[150, 300, 450].map((wx) => <path key={wx} d={`M${wx} 20 V118`} stroke="#3B4A55" strokeWidth={4} />)}
            <path d="M654 20 H716 Q738 20 738 46 V118 H654 Z" fill="#BFDDEB" stroke={INK} strokeWidth={5} />{[230, 560].map((dx) => <g key={dx}><rect x={dx} y={20} width={92} height={182} rx={5} fill="#2A3640" stroke={INK} strokeWidth={5} /><path d={`M${dx + 46} 20 V202`} stroke={INK} strokeWidth={4} /></g>)}</>}
      <g transform={flip ? "translate(700 0) scale(-1 1) translate(-700 0)" : undefined}>
        <rect x={coach ? 622 : 656} y={coach ? -4 : 24} width={coach ? 96 : 84} height={coach ? 28 : 24} rx={5} fill="#16181C" /><text x={coach ? 670 : 698} y={coach ? 18 : 43} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={800} fontSize={coach ? 23 : 20} fill="#FFB02E">{num}</text>
      </g>
      <g transform={flip ? "translate(110 0) scale(-1 1) translate(-110 0)" : undefined}><text x={110} y={182} textAnchor="middle" fontFamily="Inter, Arial" fontStyle="italic" fontWeight={800} fontSize={26} fill="#fff" opacity={0.92}>osea</text></g>
      <path d="M736 168 q18 -4 24 8" stroke="#FFF3C4" strokeWidth={8} fill="none" strokeLinecap="round" />
      {wheel(150)}{wheel(coach ? 600 : 610)}
    </g>
  );
};

/** A frappé: tall glass, foam on top, straw, ice. Origin at the base of the glass. */
export const Frappe = ({ x, y, s = 1, level = 1 }: { x: number; y: number; s?: number; level?: number }) => {
  const top = -250 + (1 - level) * 150;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={6} rx={78} ry={12} fill="#000" opacity={0.14} />
      <path d={`M-58 ${top + 40} L-50 0 L50 0 L58 ${top + 40} Z`} fill="#8B5A3C" /><path d={`M-58 ${top + 40} L-62 ${top} L62 ${top} L58 ${top + 40} Z`} fill="#E9D5B5" />
      {[[-22, -70], [18, -110], [-10, -150], [26, -40]].map(([ix, iy], i) => iy > top + 44 ? <rect key={i} x={ix} y={iy} width={30} height={28} rx={6} fill="#C99B76" opacity={0.6} transform={`rotate(${i * 17} ${ix + 15} ${iy + 14})`} /> : null)}
      <path d="M-66 -270 L-50 0 L50 0 L66 -270" fill="none" stroke={INK} strokeWidth={6} /><path d="M-40 -240 L-34 -40" stroke="#FFF" strokeWidth={8} opacity={0.5} fill="none" />
      <path d="M22 -20 L64 -350" stroke={INK} strokeWidth={16} fill="none" /><path d="M22 -20 L64 -350" stroke="#E8850C" strokeWidth={9} fill="none" />
    </g>
  );
};

/** A leaning plane-tree branch or potted plant blob for the near foreground. */
export const Leaves = ({ x, y, s = 1, fill = "#4E6B3A" }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="none">{[[0, 0, 90], [80, -40, 70], [-70, -30, 76], [30, -110, 80], [-50, -120, 64], [120, -120, 60]].map(([cx, cy, r], i) => <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.62} fill={fill} opacity={0.94} transform={`rotate(${i * 31 - 40} ${cx} ${cy})`} />)}</g>
);
