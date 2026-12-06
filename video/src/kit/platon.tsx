import React from "react";
import { C } from "./brand";

/**
 * 1st April Avenue, Paralimni, drawn from Dami's photos of 6 Dec 2026 (video/ref/platon): Platon All Day Cafe on one
 * side, the bus stop "1 Apriliou Ave. - Georgiou Griva Digeni Ave." (stop 40527) outside Bambina on the other.
 * Both businesses agreed to be shown. Layers are separate so the depth camera can slide them.
 */
const INK = C.ink;

export const Sky = () => (
  <g>
    <defs><linearGradient id="pl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5D9FE0" /><stop offset="0.6" stopColor="#A9D2F2" /><stop offset="1" stopColor="#E4F1F8" /></linearGradient></defs>
    <rect x={-500} y={-400} width={2100} height={1700} fill="url(#pl-sky)" />
    {[[60, 330, 1.5], [640, 210, 1.2], [1040, 420, 1.7], [-220, 520, 1.3], [420, 560, 1]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={0.92}>
        <ellipse cx={0} cy={0} rx={150} ry={34} /><ellipse cx={-60} cy={-26} rx={70} ry={36} /><ellipse cx={30} cy={-40} rx={86} ry={46} /><ellipse cx={110} cy={-14} rx={60} ry={28} />
        <ellipse cx={10} cy={12} rx={140} ry={20} fill="#C9D6E4" opacity={0.5} />
      </g>
    ))}
  </g>
);

/** Low white blocks further up the avenue, with the water tanks and the lamp posts. */
export const FarStreet = ({ y = 1000 }: { y?: number }) => (
  <g>
    {[[-420, 300, 250], [-110, 240, 300], [960, 300, 210], [1260, 340, 280]].map(([x, w, h], i) => (
      <g key={i}><rect x={x} y={y - h} width={w} height={h + 60} fill={i % 2 ? "#F4F3EF" : "#ECEAE4"} />
        {[0, 1, 2].map((j) => <rect key={j} x={x + 30 + j * (w / 3.2)} y={y - h + 44} width={44} height={56} rx={3} fill="#9FB7C6" opacity={0.75} />)}
        <rect x={x + w * 0.55} y={y - h - 44} width={40} height={44} rx={8} fill="#D5D2CA" /><path d={`M${x + w * 0.55 - 6} ${y - h} l52 0`} stroke="#8A8880" strokeWidth={4} /></g>
    ))}
    {[-60, 420, 980].map((x, i) => <g key={i} stroke="#9AA0A8" strokeWidth={7} fill="none" strokeLinecap="round"><path d={`M${x} ${y} L${x} ${y - 300} Q${x} ${y - 350} ${x - 50} ${y - 352}`} /><rect x={x - 78} y={y - 360} width={34} height={10} rx={4} fill="#9AA0A8" stroke="none" /></g>)}
  </g>
);

/** The Bambina building: white upper floor with grey balcony boxes, a timber-plank ground floor with coloured discs and two round wreathed windows. */
export const Bambina = ({ x = 250, y = 1000 }: { x?: number; y?: number }) => {
  const W = 640;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-500} width={W} height={500} fill="#F3F2EE" /><rect x={W - 150} y={-560} width={150} height={60} fill="#EDEBE6" />
      {[40, 250, 460].map((bx, i) => (
        <g key={i} transform={`translate(${bx} ${-470 + i * -14})`}>
          <rect x={0} y={0} width={150} height={56} fill="#8D97A6" /><rect x={-4} y={-10} width={158} height={10} fill="#3B3F46" />
          <rect x={34} y={56} width={64} height={104} fill="#B9CBD6" /><rect x={34} y={56} width={64} height={104} fill="none" stroke="#fff" strokeWidth={5} />
          <rect x={104} y={40} width={34} height={26} rx={4} fill="#E3E1DB" stroke="#B5B3AD" strokeWidth={2} />
          <rect x={0} y={128} width={150} height={52} fill="#8D97A6" />
          {Array.from({ length: 9 }).map((_, j) => <rect key={j} x={6 + j * 16} y={86} width={4} height={44} fill="#fff" />)}<rect x={2} y={82} width={146} height={5} fill="#fff" />
        </g>
      ))}
      {/* timber planks */}
      <rect x={0} y={-250} width={W - 60} height={250} fill="#B88B5E" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={0} y={-250 + i * 42} width={W - 60} height={3} fill="#8E6842" opacity={0.6} />)}
      {[[0, -210, 60, "#D9B58B"], [120, -128, 90, "#C79A6C"], [330, -170, 120, "#D2A97C"], [60, -44, 140, "#C99F72"]].map(([px, py, pw, f], i) => <rect key={i} x={px as number} y={py as number} width={pw as number} height={40} fill={f as string} opacity={0.55} />)}
      {/* discs */}
      {[[400, -212, 28, "#7CC6B4"], [468, -160, 16, "#66AEE6"], [520, -206, 24, "#E8BF4F"], [352, -128, 22, "#E0655A"], [60, -206, 12, "#E0A23B"], [300, -214, 12, "#C9A66B"]].map(([cx, cy, r, f], i) => <circle key={i} cx={cx as number} cy={cy as number} r={r as number} fill={f as string} stroke="#2A2A2A" strokeWidth={5} />)}
      {/* the name, each letter its own colour */}
      {"BAMBINA".split("").map((ch, i) => <text key={i} x={96 + i * 25} y={-150} fontFamily="Arial Rounded MT Bold, Arial, sans-serif" fontWeight={900} fontSize={38} fill={["#F2B33D", "#E0655A", "#66AEE6", "#7CC6B4", "#E59ACF", "#F2B33D", "#E0655A"][i]} stroke="#fff" strokeWidth={1.5}>{ch}</text>)}
      {/* round windows with wreaths */}
      {[410, 520].map((cx, i) => <g key={i}><circle cx={cx} cy={-62} r={54} fill="#1E2A30" /><circle cx={cx} cy={-62} r={50} fill="none" stroke="#2F6B3C" strokeWidth={12} strokeDasharray="10 5" /><circle cx={cx - 30} cy={-104} r={7} fill="#D2463A" /><circle cx={cx + 34} cy={-24} r={6} fill="#D2463A" /><rect x={cx - 26} y={-84} width={52} height={40} fill="#3A4C55" opacity={0.7} /></g>)}
      {/* awning and door */}
      <path d="M140 -118 h120 l18 34 h-156 Z" fill="#EFE7D6" stroke="#CFC6B2" strokeWidth={2} /><rect x={160} y={-84} width={84} height={84} fill="#27343A" /><path d="M202 -84 V0" stroke="#4A5A62" strokeWidth={3} />
      <rect x={0} y={-250} width={W - 60} height={26} fill="#000" opacity={0.16} /><path d={`M${W - 60} -250 h60 v250 h-60 Z`} fill="#000" opacity={0.08} />
      <rect x={0} y={0} width={W} height={10} fill="#C9C4B8" />
    </g>
  );
};

/** The bus stop pylon of Famagusta district: grey post, blue BUS panel, a small flat roof, the paper timetable, bench and bin. */
export const StopPylon = ({ x = 560, y = 1000, s = 1 }: { x?: number; y?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={70} cy={2} rx={150} ry={9} fill="#000" opacity={0.14} />
    <path d="M-30 0 V-360 L18 -412 H38 V0 Z" fill="#8E9299" /><path d="M-30 0 V-240 L-4 -262 H38 V0 Z" fill="#2F3238" />
    <path d="M-24 -352 L16 -398 H32 V-284 L-24 -284 Z" fill="#2D6CDF" /><text x={5} y={-312} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={800} fontSize={17} fill="#fff">BUS</text>
    <path d="M-50 -280 H190 L206 -262 H-50 Z" fill="#23262B" /><rect x={-50} y={-262} width={256} height={8} fill="#3A3E45" />
    <rect x={-14} y={-214} width={40} height={26} rx={4} fill="#E9EEF0" /><rect x={-14} y={-180} width={40} height={90} rx={2} fill="#F7F7F2" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-9} y={-170 + i * 13} width={30} height={3} fill="#8A8F96" />)}
    <rect x={150} y={-250} width={8} height={250} fill="#4A4E55" /><rect x={50} y={-250} width={104} height={190} fill="#BFDDEB" opacity={0.25} />
    <rect x={46} y={-58} width={110} height={10} rx={3} fill="#8A5A3A" /><rect x={56} y={-48} width={6} height={48} fill="#3A3E45" /><rect x={140} y={-48} width={6} height={48} fill="#3A3E45" />
    <path d="M176 0 V-66 Q176 -84 194 -84 Q212 -84 212 -66 V0 Z" fill="#23262B" /><ellipse cx={194} cy={-66} rx={12} ry={5} fill="#555A62" />
  </g>
);

/** The neighbours either side of Bambina: the long shoe shop (drawn without its name) and the low white house with a stone-and-rail fence. */
export const Neighbours = ({ y = 1000 }: { y?: number }) => (
  <g>
    <rect x={-260} y={y - 250} width={510} height={250} fill="#EDEDEA" /><rect x={-260} y={y - 150} width={510} height={44} fill="#F6F5F2" stroke="#D9D6CE" strokeWidth={2} />
    <rect x={-230} y={y - 96} width={150} height={96} fill="#9DB3BE" opacity={0.7} /><rect x={-60} y={y - 96} width={150} height={96} fill="#9DB3BE" opacity={0.55} />
    <rect x={890} y={y - 300} width={520} height={300} fill="#F7F7F4" /><rect x={880} y={y - 312} width={540} height={16} fill="#E6E4DE" />
    <rect x={960} y={y - 190} width={90} height={120} fill="#B7C4CC" /><rect x={1130} y={y - 200} width={70} height={200} fill="#7A5236" /><circle cx={1165} cy={y - 150} r={14} fill="none" stroke="#3E7B45" strokeWidth={6} />
    <rect x={900} y={y - 64} width={520} height={64} fill="#D9D2C2" />{Array.from({ length: 26 }).map((_, i) => <rect key={i} x={906 + i * 20} y={y - 120} width={4} height={58} fill="#B9BDC4" />)}<rect x={900} y={y - 124} width={520} height={5} fill="#B9BDC4" />
    <rect x={1250} y={y - 380} width={50} height={60} rx={6} fill="#D8D5CC" /><rect x={1262} y={y - 322} width={6} height={22} fill="#8A8880" /><rect x={1282} y={y - 322} width={6} height={22} fill="#8A8880" />
  </g>
);

/** Far pavement, the road with its yellow bus box, and the wet patches of a December morning. */
export const Road = ({ y = 1000 }: { y?: number }) => (
  <g>
    <rect x={-700} y={y} width={2500} height={46} fill="#C7C2B6" /><rect x={-700} y={y + 18} width={2500} height={8} fill="#E0B94A" opacity={0.7} />
    <rect x={-700} y={y + 46} width={2500} height={240} fill="#74777D" />
    <rect x={-700} y={y + 46} width={2500} height={10} fill="#4B4E54" />
    <path d={`M380 ${y + 62} H860 M380 ${y + 62} L540 ${y + 120} H860`} stroke="#E0B94A" strokeWidth={7} fill="none" />
    <path d={`M-700 ${y + 178} H1800`} stroke="#F4F1E8" strokeWidth={8} /><path d={`M-700 ${y + 130} H1800`} stroke="#F4F1E8" strokeWidth={5} strokeDasharray="60 46" opacity={0.75} />
    <ellipse cx={240} cy={y + 220} rx={220} ry={18} fill="#5F6268" opacity={0.6} /><ellipse cx={980} cy={y + 96} rx={160} ry={12} fill="#5F6268" opacity={0.5} />
  </g>
);

/** Our side: the red cycle lane with its white dashes and bollards, then the pale pavement with the yellow tactile strip. */
export const NearSide = ({ y = 1290 }: { y?: number }) => (
  <g>
    <rect x={-700} y={y} width={2500} height={86} fill="#8E3B33" /><path d={`M-700 ${y + 43} H1800`} stroke="#F4F1E8" strokeWidth={6} strokeDasharray="34 30" />
    <g transform={`translate(700 ${y + 22})`} stroke="#F4F1E8" strokeWidth={5} fill="none"><circle cx={0} cy={26} r={12} /><circle cx={44} cy={26} r={12} /><path d="M0 26 L18 6 L40 6 L44 26 M18 6 L26 26 L0 26" /></g>
    <rect x={-700} y={y + 86} width={2500} height={220} fill="#D5D0C4" />
    {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${-700 + i * 86} ${y + 86} V${y + 306}`} stroke="#BDB8AC" strokeWidth={3} />)}<path d={`M-700 ${y + 196} H1800`} stroke="#BDB8AC" strokeWidth={3} />
    <rect x={-700} y={y + 120} width={2500} height={40} fill="#E2BF55" /><path d={`M-700 ${y + 133} H1800 M-700 ${y + 147} H1800`} stroke="#C9A53E" strokeWidth={3} />
    {[260, 820].map((bx) => <g key={bx}><rect x={bx} y={y + 30} width={18} height={84} rx={8} fill="#4A4E55" /><rect x={bx} y={y + 46} width={18} height={12} fill="#E2BF55" /></g>)}
  </g>
);

/** A planter of the kind along the terrace: dark box, grasses and one pink cordyline. */
export const Planter = ({ x, y, s = 1, pink = false }: { x: number; y: number; s?: number; pink?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 11 }).map((_, i) => { const a = -62 + i * 12.4; return <path key={i} d={`M0 -90 Q${a * 1.1} ${-230 - (i % 3) * 30} ${a * 2.6} ${-250 + Math.abs(a) * 1.2}`} stroke={pink && i % 3 === 1 ? "#D5467E" : i % 2 ? "#5F8A3E" : "#3F6B33"} strokeWidth={pink && i % 3 === 1 ? 20 : 12} fill="none" strokeLinecap="round" />; })}
    <path d="M-92 -96 H92 L80 0 H-80 Z" fill="#2B2E34" stroke={INK} strokeWidth={4} /><rect x={-96} y={-104} width={192} height={14} fill="#3A3E45" />
  </g>
);

/** The dark pergola we are sitting under: roof edge, two posts, and the warm icicle lights along the beam. */
export const Pergola = ({ f = 0 }: { f?: number }) => (
  <g>
    <rect x={-400} y={-300} width={1900} height={560} fill="#4B4A48" /><rect x={-400} y={200} width={1900} height={70} fill="#1E1E20" />
    <path d="M-400 110 H1500" stroke="#2C2B2A" strokeWidth={10} /><rect x={300} y={60} width={150} height={8} rx={4} fill="#D9D5CC" opacity={0.6} /><rect x={760} y={40} width={150} height={8} rx={4} fill="#D9D5CC" opacity={0.6} />
    {Array.from({ length: 38 }).map((_, i) => { const x = -300 + i * 46, len = 46 + ((i * 37) % 5) * 26; return <g key={i}><path d={`M${x} 268 V${268 + len}`} stroke="#EDEDE6" strokeWidth={2} opacity={0.8} />{Array.from({ length: Math.floor(len / 22) }).map((__, j) => <circle key={j} cx={x} cy={282 + j * 22} r={4.5} fill="#FFD98A" opacity={0.65 + 0.35 * Math.sin(f / 9 + i * 1.7 + j)} />)}</g>; })}
  </g>
);
export const Posts = () => (<g><rect x={64} y={200} width={46} height={1340} fill="#1B1B1D" /><rect x={968} y={200} width={46} height={1340} fill="#1B1B1D" /><rect x={-300} y={1470} width={1700} height={12} fill="#BFDDEB" opacity={0.35} /></g>);

/** The terrace floor and a low sofa back with sage cushions, from the seat photo. */
export const Sofa = ({ y = 1560 }: { y?: number }) => (
  <g>
    <rect x={-400} y={y - 70} width={1900} height={700} fill="#3B3632" />{Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${-400 + i * 120} ${y - 70} l-60 700`} stroke="#2A2623" strokeWidth={4} />)}
    <rect x={90} y={y + 150} width={900} height={400} rx={26} fill="#6E6A66" stroke={INK} strokeWidth={6} />
    <rect x={130} y={y + 96} width={380} height={170} rx={30} fill="#B9C39A" stroke={INK} strokeWidth={6} /><rect x={560} y={y + 96} width={380} height={170} rx={30} fill="#B9C39A" stroke={INK} strokeWidth={6} />
    <rect x={30} y={y + 120} width={90} height={440} rx={14} fill="#2B2E34" stroke={INK} strokeWidth={6} /><rect x={960} y={y + 120} width={90} height={440} rx={14} fill="#2B2E34" stroke={INK} strokeWidth={6} />
  </g>
);

/**
 * Platon from across the road: the white two-storey row, the black fascia with the name in Greek, dark awnings over the
 * terrace, the gazebo with the pink smiley, palms behind. The neighbours are drawn without their names.
 */
export const PlatonFront = ({ x = 60, y = 1000 }: { x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* palms behind the roofline */}
    {[[330, -560], [1010, -600]].map(([px, py], i) => <g key={i} transform={`translate(${px} ${py})`}><rect x={-6} y={0} width={12} height={90} fill="#7A6248" />{[-70, -40, -10, 20, 50, 80].map((a) => <path key={a} d={`M0 0 Q${a * 0.7} -50 ${a * 1.3} -14`} stroke="#3F6B33" strokeWidth={12} fill="none" strokeLinecap="round" />)}</g>)}
    {/* the row */}
    <rect x={-360} y={-360} width={330} height={360} fill="#F1F0EC" /><rect x={-330} y={-190} width={270} height={190} fill="#A9BECA" opacity={0.75} /><rect x={-330} y={-190} width={270} height={190} fill="none" stroke="#3A3E45" strokeWidth={5} />
    <rect x={0} y={-470} width={560} height={470} fill="#F6F5F1" /><rect x={560} y={-470} width={420} height={470} fill="#F1F0EC" /><rect x={980} y={-500} width={420} height={500} fill="#F6F5F1" />
    {[[60, -430, 120, 70], [240, -430, 120, 70], [640, -420, 110, 70], [800, -420, 110, 70]].map(([wx, wy, ww, wh], i) => <g key={i}><rect x={wx} y={wy} width={ww} height={wh} fill="#B9CBD6" /><rect x={wx} y={wy} width={ww} height={wh} fill="none" stroke="#fff" strokeWidth={5} /></g>)}
    <rect x={30} y={-352} width={300} height={44} fill="#9AA39B" /><rect x={120} y={-352} width={80} height={44} fill="#B5674A" />
    <circle cx={470} cy={-486} r={20} fill="#E3E1DB" stroke="#B5B3AD" strokeWidth={3} /><circle cx={760} cy={-486} r={20} fill="#E3E1DB" stroke="#B5B3AD" strokeWidth={3} />
    {/* fascia */}
    <rect x={-30} y={-300} width={620} height={84} fill="#17181A" />
    <text x={10} y={-240} fontFamily="Georgia, 'Times New Roman', serif" fontWeight={700} fontSize={58} fill="#F6F5F1">πλάτων</text>
    <text x={570} y={-246} textAnchor="end" fontFamily="Inter, Arial" fontWeight={800} fontSize={20} letterSpacing={2} fill="#F6F5F1">ALL DAY CAFE</text>
    {/* awnings and the terrace under them */}
    {[0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 190} -216 h190 l-14 62 h-190 Z`} fill="#D9D5CC" stroke="#17181A" strokeWidth={5} />)}
    <rect x={-44} y={-154} width={570} height={14} fill="#17181A" /><rect x={-44} y={-140} width={570} height={140} fill="#1E1E20" />
    {[40, 150, 260, 370, 470].map((px, i) => <g key={px} transform={`translate(${px} -6) scale(0.42)`}>{Array.from({ length: 9 }).map((_, j) => { const a = -60 + j * 15; return <path key={j} d={`M0 -90 Q${a} -220 ${a * 2.4} ${-230 + Math.abs(a)}`} stroke={i % 2 === 0 && j % 3 === 1 ? "#D5467E" : "#4F7D3A"} strokeWidth={14} fill="none" strokeLinecap="round" />; })}<path d="M-80 -96 H80 L70 0 H-70 Z" fill="#2B2E34" /></g>)}
    {[90, 230, 400].map((lx) => <circle key={lx} cx={lx} cy={-110} r={5} fill="#FFD98A" />)}
    {/* gazebo with the smiley */}
    <path d="M560 -270 L690 -330 L820 -270 Z" fill="#3A3D44" /><rect x={560} y={-270} width={260} height={270} fill="#26282D" /><rect x={580} y={-250} width={150} height={250} fill="#141517" />
    <rect x={740} y={-240} width={70} height={120} fill="#1B1C1F" stroke="#3A3D44" strokeWidth={3} /><g transform="translate(775 -180)" stroke="#F0519B" strokeWidth={6} fill="none" strokeLinecap="round"><circle r={26} /><path d="M-13 -11 l8 8 m0 -8 l-8 8 M5 -11 l8 8 m0 -8 l-8 8 M-14 8 Q0 20 14 8" /></g>
    {/* arch and the plain shopfronts beside it */}
    <path d="M880 -210 a70 60 0 0 1 140 0 V0 H880 Z" fill="#E2E0DA" /><rect x={1060} y={-250} width={200} height={250} fill="#2B2E34" /><rect x={1060} y={-320} width={200} height={70} fill="#17181A" /><rect x={1290} y={-240} width={220} height={240} fill="#C9D6DD" opacity={0.8} />
    <rect x={-400} y={0} width={2000} height={10} fill="#C9C4B8" />
  </g>
);
