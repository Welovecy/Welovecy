import React from "react";
import { C, mix } from "./brand";
import { Mini } from "./finikoudes";

const INK = C.ink;
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** A palm seen from the side: base at (x, y), h tall. `date` gives the thick, patterned trunk and full crown of the date palms on the seafront. */
export const SidePalm = ({ x, y, h, f, i = 0, date, warm = 0 }: { x: number; y: number; h: number; f: number; i?: number; date?: boolean; warm?: number }) => {
  const w = (date ? 0.085 : 0.035) * h + 3;
  const lean = (rnd(i) - 0.5) * h * 0.08, sway = Math.sin(f / 28 + i * 1.7) * h * 0.012;
  const tx = x + lean + sway, ty = y - h;
  const r = h * (date ? 0.42 : 0.2) + 14;
  const n = date ? 15 : 11;
  const sw = Math.max(1.5, Math.min(5, h / 120));
  const g1 = mix("#5F7A3A", "#5A6A2E", warm), g2 = mix("#49662F", "#465626", warm), g3 = mix("#7C9648", "#8A8A3C", warm);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x - w} ${y} Q${x + lean * 0.4 - w * 0.7} ${y - h * 0.5} ${tx - w * 0.55} ${ty} L${tx + w * 0.55} ${ty} Q${x + lean * 0.4 + w * 0.7} ${y - h * 0.5} ${x + w} ${y} Z`} fill={mix(date ? "#A98A62" : "#B79B78", "#B98A58", warm)} stroke={INK} strokeWidth={sw} />
      {date ? Array.from({ length: 9 }, (_, k) => { const p = (k + 0.5) / 9; const cx = x + lean * 0.4 * (1 - (1 - p) * (1 - p)) * 1.6, cy = y - h * p; return <path key={k} d={`M${cx - w * 0.8} ${cy} L${cx} ${cy - h * 0.035} L${cx + w * 0.8} ${cy}`} fill="none" stroke={INK} strokeWidth={sw * 0.5} opacity={0.45} />; })
        : [0.2, 0.4, 0.6, 0.8].map((p) => <path key={p} d={`M${x + lean * p - w * 0.6} ${y - h * p} l${w * 1.2} -2`} stroke={INK} strokeWidth={sw * 0.45} opacity={0.4} />)}
      {/* the skirt of dry fronds under the crown */}
      <path d={`M${tx - r * 0.22} ${ty + r * 0.34} Q${tx} ${ty - r * 0.1} ${tx + r * 0.22} ${ty + r * 0.34} Q${tx} ${ty + r * 0.2} ${tx - r * 0.22} ${ty + r * 0.34} Z`} fill="#A88955" stroke={INK} strokeWidth={sw * 0.6} />
      {Array.from({ length: n }, (_, k) => {
        const a = -Math.PI * 0.08 - (k / (n - 1)) * Math.PI * 0.84 + Math.sin(f / 31 + k * 1.3 + i) * 0.05;
        const len = r * (0.85 + 0.3 * rnd(i * 7 + k));
        const droop = len * (0.35 + 0.5 * Math.abs(Math.cos(a)));
        const mx = tx + Math.cos(a) * len * 0.6, my = ty + Math.sin(a) * len * 0.6;
        const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len + droop + Math.sin(f / 19 + k + i) * len * 0.03;
        const nx = -Math.sin(a) * len * 0.14, ny = Math.cos(a) * len * 0.14;
        return <path key={k} d={`M${tx} ${ty} Q${mx + nx} ${my + ny - droop * 0.1} ${ex} ${ey} Q${mx - nx} ${my - ny + droop * 0.25} ${tx} ${ty} Z`} fill={[g1, g2, g3][k % 3]} stroke={INK} strokeWidth={sw * 0.6} />;
      })}
    </g>
  );
};

/** The seafront lamp: a dark post with curled arms and white globes. `lit` 0 to 1. */
export const GlobeLamp = ({ x, y, h, lit = 0 }: { x: number; y: number; h: number; lit?: number }) => {
  const u = h / 100, post = "#2B3A44";
  const globe = (gx: number, gy: number, k: number) => (
    <g key={k}>
      {lit > 0 ? <circle cx={x + gx * u} cy={y - gy * u} r={15 * u} fill="#FFE2A0" opacity={0.45 * lit} /> : null}
      <circle cx={x + gx * u} cy={y - gy * u} r={5.6 * u} fill={mix("#FFFFFF", "#FFF0C2", lit)} stroke={INK} strokeWidth={Math.max(1, u * 0.9)} />
    </g>
  );
  return (
    <g strokeLinecap="round" fill="none">
      <path d={`M${x} ${y} L${x} ${y - 100 * u}`} stroke={post} strokeWidth={Math.max(2, 2.6 * u)} />
      <path d={`M${x - 3.4 * u} ${y} L${x - 2 * u} ${y - 12 * u} L${x + 2 * u} ${y - 12 * u} L${x + 3.4 * u} ${y} Z`} fill={post} stroke="none" />
      {[-1, 1].map((sg) => <path key={sg} d={`M${x} ${y - 74 * u} Q${x + sg * 16 * u} ${y - 70 * u} ${x + sg * 15 * u} ${y - 84 * u} Q${x + sg * 14 * u} ${y - 93 * u} ${x + sg * 9 * u} ${y - 88 * u}`} stroke={post} strokeWidth={Math.max(1.4, 1.5 * u)} />)}
      {globe(-15, 79, 0)}{globe(15, 79, 1)}{globe(0, 104, 2)}
    </g>
  );
};

const VP: [number, number] = [650, 900];
const S = 620;
/** World to screen: X metres right of the eye line, Y metres above the ground, z metres ahead. Eye height 1.6 m. */
const P = (X: number, Y: number, z: number): [number, number] => [VP[0] + (X * S) / z, VP[1] - ((Y - 1.6) * S) / z];
const poly = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + " Z";

/**
 * The Finikoudes promenade looking north: white seafront blocks and the road on the left, the double row of palms and globe lamps,
 * paving with its red bands, the beach and a wedge of sea on the right. Drawn from reference photos of the place, not traced.
 */
export const PromBack = ({ f, warm }: { f: number; warm: number }) => {
  const dusk = Math.max(0, (warm - 0.6) / 0.4);
  const lit = Math.max(0, (warm - 0.8) / 0.2);
  const wall = (z0: number, z1: number, hgt: number, k: number) => {
    const X = -6.6, col = mix(["#FFFFFF", "#F6F3EC", "#FBF8F1"][k % 3], "#F7D9B4", warm * 0.8);
    const floors = Math.floor(hgt / 3);
    return (
      <g key={k} stroke={INK} strokeWidth={3} strokeLinejoin="round">
        <path d={poly([P(X, 0, z0), P(X, hgt, z0), P(X, hgt, z1), P(X, 0, z1)])} fill={col} />
        {/* the end wall facing us */}
        <path d={poly([P(X, 0, z0), P(X, hgt, z0), P(X - 9, hgt, z0), P(X - 9, 0, z0)])} fill={mix("#E9EEF2", "#EBC9A2", warm * 0.8)} />
        {Array.from({ length: floors }, (_, i) => {
          const y = 3.6 + i * 3;
          if (y > hgt - 1) return null;
          const a = P(X, y, z0), b = P(X, y, z1), a2 = P(X, y + 1.1, z0), b2 = P(X, y + 1.1, z1);
          return <g key={i}><path d={poly([a, b, b2, a2])} fill={mix("#DCE6EE", "#E7C29C", warm * 0.8)} strokeWidth={2} /><path d={poly([P(X, y + 1.1, z0), P(X, y + 2.7, z0), P(X, y + 2.7, z1), P(X, y + 1.1, z1)])} fill={mix("#9DB7C8", "#B99A86", warm * 0.8)} opacity={0.55} stroke="none" /></g>;
        })}
        {/* shops and awnings at street level */}
        <path d={poly([P(X, 0, z0), P(X, 3.2, z0), P(X, 3.2, z1), P(X, 0, z1)])} fill={mix("#C9D6DC", "#D6B592", warm * 0.8)} />
        <path d={poly([P(X, 2.5, z0), P(X, 3.3, z0), P(X, 3.3, z1), P(X, 2.5, z1)])} fill={[C.sun, C.sea, "#B4462B", C.olive][k % 4]} />
      </g>
    );
  };
  const band = (z: number, d: number) => <path key={z} d={poly([P(-3.1, 0, z), P(3.6, 0, z), P(3.6, 0, z + d), P(-3.1, 0, z + d)])} fill={mix("#C9826A", "#C97A55", warm)} opacity={0.8} />;
  const palmsL = [4.6, 7.2, 10.5, 15, 21, 30, 42];
  const lampsL = [5.6, 9, 13, 18.5, 26, 37];
  const palmsR = [6.4, 11, 17, 26];
  const people: [number, number, number][] = [[-1.2, 9, 0.02], [1.8, 14, -0.03], [0.4, 22, 0.02], [2.6, 7.5, -0.015]];
  return (
    <g>
      <defs>
        <linearGradient id="pr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(mix("#3F9BE8", "#7FA9D6", Math.min(1, warm * 1.5)), "#8C97C6", dusk)} /><stop offset="0.7" stopColor={mix(mix("#9CCBF2", "#F0CFAE", Math.min(1, warm * 1.5)), "#F2B7B0", dusk)} /><stop offset="1" stopColor={mix(mix("#D6ECFA", "#FBD9B0", Math.min(1, warm * 1.5)), "#FBC58E", dusk)} /></linearGradient>
      </defs>
      <rect x={-100} y={-200} width={1280} height={1110} fill="url(#pr-sky)" />
      {[[200, 250, 1.6], [780, 170, 2.1], [1000, 420, 1.2]].map(([cx, cy, sc], i) => { const x = ((cx + f * 0.15 * (1 + i * 0.3) + 600) % 1700) - 350; return <g key={i} transform={`translate(${x} ${cy}) scale(${sc})`} fill={mix("#FFFFFF", "#FFE3CF", dusk)} opacity={0.9}><ellipse cx={0} cy={0} rx={70} ry={18} /><ellipse cx={-30} cy={-12} rx={36} ry={16} /><ellipse cx={26} cy={-16} rx={44} ry={20} /></g>; })}
      {/* hills across the bay, and the sea */}
      <path d={`M520 ${VP[1]} Q640 ${VP[1] - 46} 760 ${VP[1] - 30} Q900 ${VP[1] - 58} 1180 ${VP[1] - 24} L1180 ${VP[1]} Z`} fill={mix("#9DB6CC", "#C9A9A8", warm)} />
      <path d={poly([[VP[0] + 40, VP[1]], [1180, VP[1]], [1180, P(9.5, 0, 6)[1]], P(9.5, 0, 9), P(9.5, 0, 20), P(9.5, 0, 60)])} fill={mix("#2C7FB8", "#5E88AC", warm)} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${760 + i * 40 + Math.sin(f / 11 + i) * 14} ${VP[1] + 8 + i * 9} l${140 + i * 30} 0`} stroke={mix("#FFFFFF", "#FFE2A8", dusk)} strokeWidth={3} strokeLinecap="round" opacity={0.35 + 0.25 * Math.sin(f / 6 + i * 1.9)} />)}
      {/* ground: road, promenade, sand */}
      <path d={poly([[-100, VP[1]], VP, P(-3.3, 0, 0.9), [-100, 2000]])} fill={mix("#B9BDC2", "#C7AD98", warm)} />
      <path d={poly([VP, P(3.6, 0, 0.9), [1180, 2000], [1180, P(9.5, 0, 6)[1]], P(9.5, 0, 9), P(9.5, 0, 60)])} fill={mix("#EAD9B4", "#EEC996", warm)} />
      <path d={poly([VP, P(-3.3, 0, 0.9), P(3.6, 0, 0.9)])} fill={mix("#E6DAC6", "#EBCBA4", warm)} />
      {[1.25, 1.9, 2.9, 4.4, 6.6, 10, 15, 23].map((z) => band(z, z * 0.09))}
      <path d={`M${VP[0]} ${VP[1]} L${P(-3.3, 0, 0.9)[0]} ${P(-3.3, 0, 0.9)[1]} M${VP[0]} ${VP[1]} L${P(3.6, 0, 0.9)[0]} ${P(3.6, 0, 0.9)[1]}`} stroke={INK} strokeWidth={4} opacity={0.6} fill="none" />
      {/* the white blocks along the road */}
      {[[44, 80, 15], [27, 41, 23], [16.5, 25, 18], [9.5, 15, 25], [4.4, 8.6, 20], [1.6, 4, 24]].map(([z0, z1, h], k) => wall(z0, z1, h, k))}
      {/* parked cars */}
      {[4.2, 6.4, 9.4, 13.5, 19].map((z, i) => { const [x, y] = P(-4.9, 0, z), u = S / z / 100; return <g key={i} transform={`translate(${x} ${y}) scale(${u})`} stroke={INK} strokeWidth={3 / Math.max(0.4, u)}><path d="M-110 -20 Q-112 -62 -70 -66 L-44 -112 Q-38 -122 -20 -122 L50 -122 Q66 -122 74 -110 L96 -68 Q124 -62 122 -20 Z" fill={["#C9D2D8", "#F3F1EC", "#3F4A54", "#B4462B", "#DDE3E7"][i % 5]} /><path d="M-36 -68 L-22 -108 L44 -108 L62 -68 Z" fill="#BFDDF0" /><circle cx={-62} cy={-18} r={22} fill={INK} /><circle cx={70} cy={-18} r={22} fill={INK} /></g>; })}
      {/* the beach hut and the folded umbrellas on the sand */}
      {(() => { const [x, y] = P(6.2, 0, 8.5), u = S / 8.5 / 100; return <g transform={`translate(${x} ${y}) scale(${u})`} stroke={INK} strokeWidth={4}><rect x={-260} y={-250} width={520} height={250} fill={mix("#B5683C", "#B8622F", warm)} /><path d="M-290 -250 L0 -340 L290 -250 Z" fill={mix("#8E4E2C", "#8F4A24", warm)} /><rect x={-170} y={-200} width={340} height={70} fill="#F4F1EA" /><path d="M-260 -90 L260 -90 M-260 -45 L260 -45" strokeWidth={2} opacity={0.4} /></g>; })()}
      {Array.from({ length: 16 }, (_, i) => { const z = 6 + (i % 4) * 3.2 + Math.floor(i / 4) * 0.7, X = 5.2 + Math.floor(i / 4) * 1.5 + (i % 4) * 0.5; if (X > 4.6 && X < 7.8 && z > 7 && z < 10.4) return null; const [x, y] = P(X, 0, z), u = S / z; return <g key={i} stroke={INK} strokeWidth={Math.max(1.2, u * 0.03)}><path d={`M${x} ${y} L${x} ${y - u * 2.2}`} /><path d={`M${x - u * 0.16} ${y - u * 0.9} L${x} ${y - u * 2.3} L${x + u * 0.16} ${y - u * 0.9} Z`} fill="#FFFFFF" /></g>; })}
      {/* people out for a walk */}
      {people.map(([X, z0, v], i) => { const z = z0 + ((f * v + 400) % 6) - 3; const [x, y] = P(X, 0, Math.max(5, z)); return <Mini key={i} x={x} y={y} s={(1.75 * S) / Math.max(5, z) / 52} light={{ sx: 0.5, sy: -0.15, warm }} walk={f / 3.6 + i} flip={v > 0} />; })}
      {/* palms and lamps, far ones first */}
      {palmsR.slice().reverse().map((z, i) => { const [x, y] = P(4.3, 0, z); return <SidePalm key={`r${i}`} x={x} y={y} h={(7.5 * S) / z} f={f} i={i + 40} date warm={warm} />; })}
      {[...palmsL.map((z) => [z, 0] as [number, number]), ...lampsL.map((z) => [z, 1] as [number, number])].sort((a, b) => b[0] - a[0]).map(([z, kind], i) => {
        if (kind) { const [x, y] = P(-2.5, 0, z); return <GlobeLamp key={`l${z}`} x={x} y={y} h={(6.2 * S) / z} lit={lit} />; }
        const [x, y] = P(-3.7, 0, z), tall = palmsL.indexOf(z) % 2 === 1;
        return <SidePalm key={`p${z}`} x={x} y={y} h={((tall ? 13 : 7.5) * S) / z} f={f} i={i} date={!tall} warm={warm} />;
      })}
      {/* benches and bins by the kerb */}
      {[6.6, 11].map((z) => { const [x, y] = P(-2.1, 0, z), u = S / z / 100; return <g key={z} transform={`translate(${x} ${y}) scale(${u})`} stroke={INK} strokeWidth={5} fill="none"><path d="M-70 -50 L70 -50 M-70 -92 L70 -92 M-70 -72 L70 -72" strokeWidth={9} /><path d="M-62 0 L-62 -96 M62 0 L62 -96" strokeWidth={7} /></g>; })}
      <rect x={-100} y={-200} width={1280} height={2300} fill="#FFB86A" opacity={0.2 * warm} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

/** The restaurant terrace on the seafront road: timber slats and canopy, a glass front, white chairs, agaves in gravel and tall palm trunks. */
export const TerraceBack = ({ f, warm }: { f: number; warm: number }) => {
  const wood = mix("#8A5A3A", "#9A5E34", warm), wood2 = mix("#6E452B", "#7A4827", warm);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x={-100} y={-200} width={1280} height={900} fill={mix("#4FA3E6", "#F0CFAE", Math.min(1, warm * 1.5))} />
      {/* the white block above, with its curved balconies */}
      <rect x={-100} y={-200} width={1280} height={620} fill={mix("#FFFFFF", "#F7DDBC", warm)} stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((r) => <g key={r} stroke={INK} strokeWidth={4}><path d={`M-100 ${20 + r * 110} L760 ${20 + r * 110} Q840 ${20 + r * 110} 840 ${62 + r * 110} L-100 ${62 + r * 110} Z`} fill={mix("#E9EEF2", "#EBCDA8", warm)} /><rect x={-100} y={62 + r * 110} width={900} height={50} fill={mix("#A9C2D2", "#B99E88", warm)} opacity={0.55} stroke="none" /></g>)}
      {/* timber slat wall */}
      <rect x={-100} y={330} width={1280} height={300} fill={wood} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-100 ${362 + i * 32} L1180 ${362 + i * 32}`} stroke={wood2} strokeWidth={6} />)}
      {/* the glass front, with the palms and the bright street in it */}
      <rect x={-100} y={720} width={1280} height={640} fill={mix("#33444F", "#4A4640", warm)} stroke={INK} strokeWidth={5} />
      {[60, 330, 600, 870].map((x, i) => <g key={i}><rect x={x} y={740} width={250} height={600} fill={mix("#7FA8BF", "#B79E8A", warm)} opacity={0.5} /><path d={`M${x + 30} 760 l70 150 M${x + 80} 760 l40 86`} stroke="#FFFFFF" strokeWidth={10} opacity={0.22} /><path d={`M${x + 250} 730 L${x + 250} 1350`} stroke={INK} strokeWidth={8} /></g>)}
      {/* canopy on steel ties */}
      <path d="M-100 630 L1180 630 L1180 700 L-100 724 Z" fill={wood} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-60 + i * 80} 632 L${-60 + i * 80} ${722 - i * 1.5}`} stroke={wood2} strokeWidth={5} />)}
      {[160, 620, 1000].map((x) => <path key={x} d={`M${x} 632 L${x + 120} 380`} stroke={INK} strokeWidth={3} opacity={0.7} />)}
      {/* tall palm trunks in front */}
      {[[96, 60], [985, 66]].map(([x, w], i) => <g key={i}><path d={`M${x - w / 2} 1420 L${x - w / 2 + 6} -200 L${x + w / 2 - 6} -200 L${x + w / 2} 1420 Z`} fill={mix("#A98A62", "#B98A58", warm)} stroke={INK} strokeWidth={5} />{Array.from({ length: 22 }, (_, k) => <path key={k} d={`M${x - w / 2 + 4} ${1380 - k * 74} L${x} ${1352 - k * 74} L${x + w / 2 - 4} ${1380 - k * 74}`} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.4} />)}</g>)}
      {/* gravel bed with agaves, and white terrace chairs */}
      <rect x={-100} y={1360} width={1280} height={700} fill={mix("#E4D8C2", "#E8C9A0", warm)} /><path d="M-100 1360 L1180 1360" stroke={INK} strokeWidth={5} />
      {[[120, 1380, 1], [430, 1400, 1.25], [560, 1372, 0.8], [840, 1396, 1.15], [1030, 1376, 0.9]].map(([x, y, sc], i) => <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} stroke={INK} strokeWidth={4}>{[-70, -44, -18, 0, 18, 44, 70].map((a, k) => <path key={k} d={`M0 0 Q${a * 0.5} -70 ${a * 1.3 + Math.sin(f / 30 + k + i) * 2} ${-110 + Math.abs(a) * 0.5} Q${a * 0.9} -50 ${a * 0.16} 0 Z`} fill={k % 2 ? mix("#6F9A7E", "#7C9468", warm) : mix("#557F68", "#667E54", warm)} />)}</g>)}
      <rect x={-100} y={-200} width={1280} height={2300} fill="#FFB86A" opacity={0.16 * warm} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};
