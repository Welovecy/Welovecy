import React from "react";
import { C, FONT, mix } from "./brand";

/**
 * Finikoudes, Larnaca, drawn in code as one living scene: sea and marina, the beach with its white umbrellas,
 * the palm promenade with its double-globe lamps, the kiosk and bus shelter, the road and the cafes.
 * An original drawing of a real public place. World size 1080 x 1920; the beach faces east, so the afternoon sun
 * comes from behind the town and shadows stretch towards the sea.
 */
export const WORLD = { w: 1080, h: 1920, horizon: 560, shore: 850, prom: 1210, road: 1500, cafes: 1612 };

export type Light = { sx: number; sy: number; warm: number };
/** Shadow direction and warmth for a clock time in minutes (11:30 to 16:20). */
export const lightAt = (clock: number): Light => {
  const t = Math.min(1, Math.max(0, (clock - 690) / (975 - 690)));
  const e = t * t * (3 - 2 * t);
  return { sx: -0.75 + 0.3 * e, sy: -0.08 - 0.62 * e, warm: Math.min(1, Math.max(0, (clock - 840) / 135)) * (0.4 + 0.6 * e) };
};
const len = (l: Light) => 0.55 + 1.5 * l.warm;

const INK = C.ink;
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export const Palm = ({ x, y, h = 190, r = 62, f, i = 0, light, big }: { x: number; y: number; h?: number; r?: number; f: number; i?: number; light: Light; big?: boolean }) => {
  const lean = (rnd(i) - 0.5) * 26;
  const sway = Math.sin(f / 26 + i * 1.9) * 2.4;
  const tx = x + lean + sway, ty = y - h;
  const L = len(light) * h * 0.55;
  const fronds = big ? 15 : 12;
  return (
    <g>
      <path d={`M${x} ${y} L${x + light.sx * L} ${y + light.sy * L}`} stroke="#000" strokeOpacity={0.13} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={x + light.sx * L} cy={y + light.sy * L} rx={r * 0.62} ry={r * 0.3} fill="#000" opacity={0.13} />
      <path d={`M${x - 7} ${y} Q${x + lean * 0.3} ${y - h * 0.5} ${tx - 4} ${ty} L${tx + 4} ${ty} Q${x + lean * 0.3 + 9} ${y - h * 0.5} ${x + 7} ${y} Z`} fill="#B9976F" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {[0.2, 0.36, 0.52, 0.68, 0.84].map((p) => <path key={p} d={`M${x + lean * p * p - 6 + p * 2} ${y - h * p} l${11 - p * 4} -3`} stroke={INK} strokeWidth={1.4} opacity={0.45} />)}
      {/* dry skirt */}
      {[-1, 0, 1].map((k) => <path key={k} d={`M${tx} ${ty + 2} q${k * 16} 12 ${k * 22} 34`} stroke="#A98B5E" strokeWidth={5} strokeLinecap="round" fill="none" />)}
      {Array.from({ length: fronds }, (_, k) => {
        const a = (k / fronds) * Math.PI * 2 + i + Math.sin(f / 30 + k) * 0.035;
        const rr = r * (0.82 + 0.3 * rnd(i * 7 + k));
        const ex = tx + Math.cos(a) * rr, ey = ty + Math.sin(a) * rr * 0.72 + Math.max(0, Math.sin(a)) * 10;
        const nx = -Math.sin(a) * rr * 0.2, ny = Math.cos(a) * rr * 0.15;
        const mx = tx + Math.cos(a) * rr * 0.55, my = ty + Math.sin(a) * rr * 0.4 - 6;
        return <path key={k} d={`M${tx} ${ty} Q${mx + nx} ${my + ny} ${ex} ${ey} Q${mx - nx} ${my - ny} ${tx} ${ty} Z`} fill={k % 3 === 0 ? "#72864A" : k % 3 === 1 ? "#4E5B31" : "#5F7039"} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />;
      })}
      <circle cx={tx} cy={ty} r={5} fill="#3E4A27" />
    </g>
  );
};

export const Umbrella = ({ x, y, s = 1, light, closed }: { x: number; y: number; s?: number; light: Light; closed?: boolean }) => {
  const L = len(light) * 30 * s;
  return (
    <g>
      <ellipse cx={x + light.sx * L} cy={y + 30 * s + light.sy * L} rx={(closed ? 9 : 31) * s} ry={(closed ? 4 : 11) * s} fill="#000" opacity={0.16} />
      <path d={`M${x} ${y} L${x} ${y + 30 * s}`} stroke={INK} strokeWidth={2.2 * s} />
      {closed ? <path d={`M${x} ${y - 16 * s} L${x - 6 * s} ${y + 12 * s} L${x + 6 * s} ${y + 12 * s} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={1.8 * s} strokeLinejoin="round" /> : (
        <>
          <path d={`M${x - 34 * s} ${y} Q${x - 30 * s} ${y - 20 * s} ${x} ${y - 22 * s} Q${x + 30 * s} ${y - 20 * s} ${x + 34 * s} ${y} Q${x} ${y + 9 * s} ${x - 34 * s} ${y} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={2 * s} strokeLinejoin="round" />
          <path d={`M${x} ${y - 22 * s} L${x - 14 * s} ${y + 4 * s} M${x} ${y - 22 * s} L${x + 14 * s} ${y + 4 * s} M${x} ${y - 22 * s} L${x} ${y + 5 * s}`} stroke={INK} strokeWidth={1} opacity={0.35} fill="none" />
        </>
      )}
    </g>
  );
};

export const Sunbed = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2} strokeLinejoin="round">
    <path d="M-30 6 L22 6 L34 -8 L28 -10 L18 0 L-30 0 Z" fill="#FFFFFF" />
    <path d="M-24 6 L-24 12 M18 6 L18 12" />
  </g>
);

export const Lamp = ({ x, y, s = 1, lit = 0 }: { x: number; y: number; s?: number; lit?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeLinecap="round" fill="none">
    <path d="M0 0 L0 -118" strokeWidth={3.4} />
    <path d="M-5 0 L5 0" strokeWidth={5} />
    <path d="M0 -104 q-16 -4 -18 -18 M0 -104 q16 -4 18 -18 M0 -118 l0 -8" strokeWidth={2.2} />
    {lit > 0 ? [[-18, -128], [18, -128], [0, -134]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={20} fill="#FFE2A0" stroke="none" opacity={0.45 * lit} />) : null}
    {[[-18, -128], [18, -128], [0, -134]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={8} fill={mix("#FFFFFF", "#FFE9B0", lit)} strokeWidth={2} />)}
  </g>
);

/** A small figure for the wide view. Everyone is ink and paper; only Lou wears the orange hat. */
export const Mini = ({ x, y, s = 1, walk, lou, sit, flip, light, wave }: { x: number; y: number; s?: number; walk?: number; lou?: boolean; sit?: boolean; flip?: boolean; light: Light; wave?: number }) => {
  const leg = walk === undefined ? 0 : Math.sin(walk) * 5;
  const L = len(light) * 26 * s;
  return (
    <g>
      {!sit ? <path d={`M${x} ${y} L${x + light.sx * L} ${y + light.sy * L}`} stroke="#000" strokeOpacity={0.17} strokeWidth={6 * s} strokeLinecap="round" /> : null}
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {sit ? <path d="M-3 -14 L8 -12 L10 0 M3 -14 L14 -13 L16 -1" /> : <><path d={`M-3 -16 L${-5 + leg} 0`} /><path d={`M3 -16 L${5 - leg} 0`} /></>}
        <path d="M-6 -36 Q0 -39 6 -36 L4 -15 Q0 -13 -4 -15 Z" fill={C.paper} />
        {wave !== undefined ? <path d={`M5 -33 L${13 + Math.sin(wave) * 2} -46`} /> : <path d={`M5 -33 L${9 - leg * 0.5} -20`} />}
        <path d={`M-5 -33 L${-9 + leg * 0.5} -20`} />
        <circle cx={0} cy={-44} r={7} fill={C.paper} />
        {lou ? <g><ellipse cx={0} cy={-50} rx={13} ry={3.4} fill={C.sun} strokeWidth={2} /><path d="M-6 -50 Q-6 -58 0 -58 Q6 -58 6 -50 Z" fill={C.sun} strokeWidth={2} /></g> : null}
      </g>
    </g>
  );
};

export const MiniCat = ({ x, y, s = 1, f }: { x: number; y: number; s?: number; f: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={C.paper} stroke={INK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M-11 0 Q-13 -11 -5 -13 L-3 -18 L0 -13 L4 -13 L6 -18 L8 -12 Q11 -8 9 -3 Q15 -3 ${17 + Math.sin(f / 9) * 2} ${-11 + Math.sin(f / 9) * 2}`} />
    <path d="M-11 0 L9 0" />
  </g>
);

export const Bus = ({ x, y, s = 1, route = "425", light }: { x: number; y: number; s?: number; route?: string; light: Light }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={130 + light.sx * 18} cy={4 + light.sy * 8} rx={140} ry={10} fill="#000" opacity={0.16} />
    <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
      <path d="M0 -86 Q0 -98 14 -98 L246 -98 Q262 -98 264 -80 L268 -22 Q268 -8 254 -8 L10 -8 Q0 -8 0 -18 Z" fill="#FFFFFF" />
      <path d="M8 -108 L238 -108 Q250 -108 252 -98 L14 -98 Q8 -98 8 -108 Z" fill="#EDEDED" />
      <path d="M0 -40 L267 -40 L268 -26 L0 -26 Z" fill={C.accent} strokeWidth={0} />
      {[14, 62, 110, 158].map((wx) => <rect key={wx} x={wx} y={-86} width={42} height={36} rx={5} fill="#BFDDF0" strokeWidth={2.4} />)}
      <path d="M210 -86 L246 -86 Q254 -86 256 -76 L259 -50 L210 -50 Z" fill="#BFDDF0" strokeWidth={2.4} />
      <rect x={206} y={-97} width={46} height={9} rx={2} fill={INK} strokeWidth={0} />
      <circle cx={56} cy={-8} r={15} fill={INK} /><circle cx={56} cy={-8} r={6} fill="#B9B9B9" strokeWidth={0} />
      <circle cx={212} cy={-8} r={15} fill={INK} /><circle cx={212} cy={-8} r={6} fill="#B9B9B9" strokeWidth={0} />
    </g>
    <rect x={172} y={-82} width={30} height={20} rx={3} fill={INK} />
    <text x={187} y={-67} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={14} fill="#FFB648">{route}</text>
  </g>
);

const Boat = ({ x, y, s = 1, mast = 0 }: { x: number; y: number; s?: number; mast?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">
    <path d="M-20 0 L20 0 L15 7 L-16 7 Z" fill="#FFFFFF" />
    <path d="M-10 0 L-7 -6 L7 -6 L10 0 Z" fill="#F2F0EB" />
    {mast ? <path d={`M0 -6 L0 ${-mast}`} strokeWidth={1.4} /> : null}
  </g>
);

/** Everything that does not move with the story: sky, sea, marina, sand, promenade, road and cafes. */
export const FinikoudesBase = ({ f, clock, light }: { f: number; clock: number; light: Light }) => {
  const { w, h, horizon, shore, prom, road, cafes } = WORLD;
  const g = light.warm;
  const skyTop = mix("#8FC6EA", "#A9C4DC", g * 0.8), skyLow = mix("#DDF0FA", "#FBDDB8", g);
  return (
    <g>
      <defs>
        <linearGradient id="fk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyLow} /></linearGradient>
        <linearGradient id="fk-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#2A76AE", "#3E6F9E", g * 0.6)} /><stop offset="0.6" stopColor={mix("#4FA3D1", "#6FA3C4", g * 0.6)} /><stop offset="1" stopColor={mix("#A6DAEA", "#CFD6D2", g * 0.6)} /></linearGradient>
        <linearGradient id="fk-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#F1E3C4", "#F3D8AE", g)} /><stop offset="1" stopColor={mix("#E7D2A8", "#EBC998", g)} /></linearGradient>
      </defs>
      <rect x={-600} y={-900} width={w + 1200} height={horizon + 900} fill="url(#fk-sky)" />
      {/* soft winter clouds */}
      {[[160, 230, 1], [720, 150, 1.3], [980, 330, 0.8], [-200, 380, 1.1]].map(([cx, cy, s], i) => {
        const x = ((cx + f * 0.12 * (1 + i * 0.3) + 800) % 1900) - 500;
        return <g key={i} transform={`translate(${x} ${cy}) scale(${s})`} fill="#FFFFFF" opacity={0.85}><ellipse cx={0} cy={0} rx={70} ry={18} /><ellipse cx={-30} cy={-12} rx={36} ry={16} /><ellipse cx={26} cy={-16} rx={44} ry={20} /></g>;
      })}
      <rect x={-600} y={horizon} width={w + 1200} height={shore - horizon + 10} fill="url(#fk-sea)" />
      <path d={`M-600 ${horizon} L${w + 600} ${horizon}`} stroke={INK} strokeWidth={1.5} opacity={0.35} />
      {/* a ship on the horizon */}
      <g transform={`translate(${860 - f * 0.03} ${horizon - 1})`} fill={mix("#56708A", "#7A6A76", g)}><path d="M-22 0 L22 0 L18 -5 L-18 -5 Z" /><rect x={2} y={-11} width={9} height={6} /></g>
      {/* wave lines */}
      {Array.from({ length: 9 }, (_, i) => {
        const y = horizon + 26 + i * 30 + i * i * 0.6;
        let d = `M-600 ${y}`;
        for (let x = -600; x <= w + 600; x += 36) d += ` L${x} ${y + Math.sin(x / 60 + f * 0.05 + i * 1.3) * (1.5 + i * 0.45)}`;
        return <path key={i} d={d} fill="none" stroke="#FFFFFF" strokeWidth={1.6 + i * 0.12} opacity={0.2 + i * 0.045} />;
      })}
      {/* the marina: breakwater and boats */}
      <path d="M-600 610 L-40 612 Q200 606 330 628 Q430 646 420 690 Q412 716 376 716" fill="none" stroke="#8D9298" strokeWidth={22} strokeLinecap="round" />
      <path d="M-600 610 L-40 612 Q200 606 330 628 Q430 646 420 690 Q412 716 376 716" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeDasharray="1 13" opacity={0.35} />
      <path d="M-600 600 L-40 602 Q200 596 330 618 Q436 636 430 690" fill="none" stroke="#C9CDD1" strokeWidth={5} strokeLinecap="round" strokeDasharray="7 9" />
      {[[40, 664, 1, 70], [110, 650, 0.9, 58], [176, 668, 1.1, 76], [236, 652, 0.85, 0], [96, 690, 1.15, 84], [20, 704, 1, 0], [170, 706, 1.2, 66], [262, 690, 1, 72], [318, 668, 0.9, 54], [-60, 676, 1.1, 80], [-130, 700, 1, 62]].map(([x, y, s, m], i) => <Boat key={i} x={x} y={y + Math.sin(f / 22 + i) * 1.2} s={s} mast={m} />)}
      {/* shore: sand and foam */}
      <rect x={-600} y={shore} width={w + 1200} height={prom - shore + 10} fill="url(#fk-sand)" />
      <path d={`M-600 ${shore} ${Array.from({ length: 60 }, (_, i) => `L${-600 + i * 40} ${shore + 6 + Math.sin(i * 0.9 + f / 14) * 5 + Math.sin(f / 31) * 4}`).join(" ")} L${w + 600} ${shore - 30} L-600 ${shore - 30} Z`} fill="url(#fk-sea)" />
      <path d={`M-600 ${shore + 8} ${Array.from({ length: 60 }, (_, i) => `L${-600 + i * 40} ${shore + 8 + Math.sin(i * 0.9 + f / 14) * 5 + Math.sin(f / 31) * 4}`).join(" ")}`} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.95} />
      {/* raked sand texture and the volleyball court */}
      {Array.from({ length: 46 }, (_, i) => <path key={i} d={`M${rnd(i) * 1700 - 300} ${shore + 40 + rnd(i, 2) * 320} l${18 + rnd(i, 3) * 26} 0`} stroke="#B9A072" strokeWidth={1.4} opacity={0.35} strokeLinecap="round" />)}
      <g transform="translate(96 1088)" stroke="#FFFFFF" strokeWidth={2.4} fill="none" opacity={0.85}><path d="M0 0 L250 0 L270 84 L-22 84 Z" /><path d="M124 -12 L124 96" stroke={INK} strokeWidth={2} opacity={0.6} /></g>
      {/* the lifeguard hut */}
      <g transform="translate(905 884)" stroke={INK} strokeWidth={2}><rect x={-12} y={-24} width={24} height={20} fill="#FFFFFF" /><path d="M-16 -24 L0 -34 L16 -24 Z" fill={C.accent} /><path d="M-9 -4 L-12 8 M9 -4 L12 8" /></g>
      {/* the promenade */}
      <rect x={-600} y={prom} width={w + 1200} height={road - prom} fill={mix("#F1E4D8", "#F6D5B4", g)} />
      {[0, 1, 2].map((r) => Array.from({ length: 13 }, (_, i) => <rect key={`${r}-${i}`} x={-420 + i * 150 + (r % 2) * 75} y={prom + 36 + r * 92} width={86} height={52} fill={mix("#DDA996", "#E3A27D", g)} opacity={0.75} />))}
      <path d={`M-600 ${prom} L${w + 600} ${prom}`} stroke={INK} strokeWidth={2.5} opacity={0.55} />
      {/* the road with its blue bay */}
      <rect x={-600} y={road} width={w + 1200} height={cafes - road} fill={mix("#CFC4BD", "#D8B9A0", g)} />
      <path d={`M-600 ${road} L${w + 600} ${road}`} stroke={INK} strokeWidth={2.5} opacity={0.6} />
      <rect x={44} y={road + 46} width={150} height={52} fill={C.accent} opacity={0.85} /><circle cx={119} cy={road + 72} r={13} fill="none" stroke="#FFFFFF" strokeWidth={3} />
      {/* the cafe row */}
      <rect x={-600} y={cafes} width={w + 1200} height={h - cafes + 600} fill={mix("#EDE4DA", "#F0D2B6", g)} />
      <path d={`M-600 ${cafes} L${w + 600} ${cafes}`} stroke={INK} strokeWidth={2.5} opacity={0.6} />
      {[-380, -140, 100, 340, 580, 820, 1060].map((x, i) => (
        <g key={i} transform={`translate(${x} ${cafes + 118})`}>
          <rect x={0} y={0} width={220} height={400} fill={["#F7EFE6", "#EADFD3", "#F3E7DA"][i % 3]} stroke={INK} strokeWidth={2.5} />
          <path d="M-8 0 L228 0 L244 62 L-24 62 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${-8 + k * 39.3} 0 L${-24 + k * 44.7} 62 L${-24 + (k + 0.5) * 44.7} 62 L${-8 + (k + 0.5) * 39.3} 0 Z`} fill={[C.sun, C.accent, "#B4462B", C.olive][i % 4]} opacity={0.9} />)}
          <path d="M-24 62 L244 62" stroke={INK} strokeWidth={2.5} />
          {/* shopfront: glass, a door, a menu board */}
          <rect x={16} y={84} width={84} height={150} rx={4} fill="#CFE6F2" stroke={INK} strokeWidth={2.2} /><path d="M58 84 L58 234" stroke={INK} strokeWidth={1.6} opacity={0.5} />
          <rect x={120} y={84} width={84} height={150} rx={4} fill="#CFE6F2" stroke={INK} strokeWidth={2.2} /><path d="M24 96 l26 30 M128 96 l26 30" stroke="#FFFFFF" strokeWidth={5} opacity={0.7} strokeLinecap="round" />
          <rect x={-10} y={150} width={22} height={34} rx={3} fill={INK} /><path d="M-6 160 l14 0 M-6 168 l10 0" stroke="#FFFFFF" strokeWidth={2} />
          {[0, 1, 2].map((q) => <g key={q} transform={`translate(${30 + q * 80} ${262 + (q % 2) * 16})`} stroke={INK} strokeWidth={2}><ellipse cx={0} cy={0} rx={18} ry={8} fill="#FFFFFF" /><circle cx={-26} cy={2} r={5} fill="#F7EFE6" /><circle cx={26} cy={2} r={5} fill="#F7EFE6" /></g>)}
        </g>
      ))}
      {/* tables outside */}
      {Array.from({ length: 11 }, (_, i) => {
        const x = -300 + i * 150 + (i % 2) * 30, y = cafes + 62 + (i % 3) * 14;
        return <g key={i} stroke={INK} strokeWidth={2}><ellipse cx={x + light.sx * 8} cy={y + 8} rx={17} ry={6} fill="#000" opacity={0.12} stroke="none" /><ellipse cx={x} cy={y} rx={16} ry={7} fill="#FFFFFF" /><path d={`M${x} ${y + 7} L${x} ${y + 18}`} /><circle cx={x - 24} cy={y + 2} r={5} fill={C.paper} /><circle cx={x + 24} cy={y + 2} r={5} fill={C.paper} /></g>;
      })}
    </g>
  );
};

/** The kiosk with its dark barrel roof and the white bus shelter beside it. */
export const KioskAndShelter = ({ light, f }: { light: Light; f: number }) => (
  <g>
    <g transform="translate(470 1392)">
      <ellipse cx={90 + light.sx * 34} cy={6 + light.sy * 30} rx={108} ry={20} fill="#000" opacity={0.14} />
      <rect x={0} y={-54} width={180} height={54} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
      {[14, 60, 106, 146].map((x, i) => <rect key={x} x={x} y={-44} width={i === 3 ? 22 : 34} height={30} fill={[C.sun, "#BFDDF0", "#F2C4D0", "#BFDDF0"][i]} stroke={INK} strokeWidth={1.6} />)}
      <path d="M-10 -54 Q-10 -98 90 -98 Q190 -98 190 -54 Z" fill="#3B4046" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {[20, 55, 90, 125, 160].map((x) => <path key={x} d={`M${x} -54 Q${x} -92 ${x + (x - 90) * 0.06} -97`} stroke="#6C737B" strokeWidth={2} fill="none" />)}
      <MiniCat x={128} y={-97} s={0.9} f={f} />
    </g>
    <g transform="translate(730 1398)">
      <ellipse cx={60 + light.sx * 26} cy={4 + light.sy * 24} rx={72} ry={13} fill="#000" opacity={0.14} />
      <path d="M0 0 L0 -62 M120 0 L120 -62" stroke={INK} strokeWidth={3} />
      <rect x={6} y={-22} width={108} height={6} fill="#8A6A4A" stroke={INK} strokeWidth={1.6} />
      <rect x={4} y={-58} width={112} height={30} fill="#BFDDF0" opacity={0.55} stroke={INK} strokeWidth={1.4} />
      <path d="M-12 -62 L132 -62 L124 -78 L-4 -78 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <g transform="translate(150 0)" stroke={INK} strokeWidth={3}><path d="M0 0 L0 -96" /><rect x={-17} y={-124} width={34} height={28} rx={5} fill={C.accent} /><text x={0} y={-104} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={13} fill="#FFFFFF" stroke="none">BUS</text></g>
    </g>
  </g>
);

/** Umbrella positions: four rows, growing towards the viewer. */
export const UMBRELLAS: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  [[905, 0.62, 30], [960, 0.74, -8], [1024, 0.88, 40], [1096, 1.04, 0]].forEach(([y, s, off]) => {
    for (let x = 330 + off; x < 1500; x += 104 * s) out.push([x, y, s]);
  });
  return out;
})();
