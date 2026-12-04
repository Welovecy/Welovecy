import { C, FONT, seg, T } from "./brand";
/** Caption chip: Inter Tight on paper, two lines at most, rising in over 150 ms. */
export const Caption = ({ f, from, to, lines, x, y, dark = false, size = 56, w }: { f: number; from: number; to: number; lines: string[]; x: number; y: number; dark?: boolean; size?: number; w?: number }) => {
  const o = seg(f, from, from + T.quick) * (1 - seg(f, to - T.quick, to));
  if (o <= 0) return null;
  const rise = 12 * (1 - seg(f, from, from + T.quick));
  const lh = size * 1.22, pad = size * 0.55;
  const width = w ?? Math.max(...lines.map((l) => l.length)) * size * 0.54 + pad * 2;
  const h = lines.length * lh + pad * 1.3;
  return (
    <g opacity={o} transform={`translate(0 ${rise})`}>
      <rect x={x - width / 2} y={y} width={width} height={h} rx={28} fill={dark ? C.ink : C.paper} />
      {lines.map((l, i) => (
        <text key={i} x={x} y={y + pad * 0.65 + lh * (i + 0.78)} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={size} fill={dark ? C.paper : C.ink} letterSpacing={-0.5}>{l}</text>
      ))}
    </g>
  );
};
