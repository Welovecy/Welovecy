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

/** A bus, side on, about 760 wide. `kind` picks the livery: the green intercity coach or the blue local bus. Wheels turn with `roll`. */
export const Bus = ({ x, y, s = 1, kind, num, roll = 0 }: { x: number; y: number; s?: number; kind: "intercity" | "local"; num: string; roll?: number }) => {
  const body = kind === "intercity" ? "#2E8B57" : "#1F6FA8", band = kind === "intercity" ? "#F4F1E8" : "#F2B33D";
  const wheel = (cx: number) => (<g transform={`translate(${cx} 208)`}><circle r={46} fill="#24262B" stroke={INK} strokeWidth={6} /><circle r={20} fill="#B9BDC4" stroke={INK} strokeWidth={4} /><g transform={`rotate(${roll})`} stroke={INK} strokeWidth={4}><path d="M-20 0 L20 0 M0 -20 L0 20" /></g></g>);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <ellipse cx={380} cy={258} rx={390} ry={16} fill="#000" opacity={0.16} />
      <path d="M26 0 L700 0 Q760 0 760 60 L760 190 Q760 208 742 208 L18 208 Q0 208 0 190 L0 26 Q0 0 26 0 Z" fill={body} stroke={INK} strokeWidth={6} />
      <rect x={0} y={128} width={760} height={30} fill={band} opacity={0.95} />
      {[40, 160, 280, 400, 520].map((wx) => <rect key={wx} x={wx} y={26} width={104} height={84} rx={10} fill="#BFDDEB" stroke={INK} strokeWidth={5} />)}
      <path d="M644 26 L716 26 Q738 26 738 52 L738 110 L644 110 Z" fill="#BFDDEB" stroke={INK} strokeWidth={5} />
      <rect x={596} y={22} width={38} height={176} rx={6} fill={body} stroke={INK} strokeWidth={5} />
      <rect x={648} y={-2} width={84} height={24} rx={6} fill="#16181C" /><text x={690} y={17} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={800} fontSize={20} fill="#FFB02E">{num}</text>
      <circle cx={748} cy={172} r={9} fill="#FFE9A8" stroke={INK} strokeWidth={3} />
      {wheel(150)}{wheel(590)}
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
