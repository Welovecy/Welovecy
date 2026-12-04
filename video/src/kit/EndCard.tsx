import { C, FONT, seg } from "./brand";
import { Cat } from "./cast";
/** End card: the heart-sun fills, the olive branch draws on, then the spoken short link. Holds 1.5 s at least. */
export const EndCard = ({ f, from, W, H, link, credit }: { f: number; from: number; W: number; H: number; link: string; credit: string }) => {
  const o = seg(f, from, from + 8);
  if (o <= 0) return null;
  const k = Math.min(W, H) / 1080;
  const cy = H * 0.36;
  const heart = 0.6 + 0.4 * seg(f, from + 3, from + 14);
  const branch = 1 - seg(f, from + 10, from + 24);
  const txt = seg(f, from + 12, from + 20);
  return (
    <g opacity={o}>
      <rect width={W} height={H} fill={C.paper} />
      <g transform={`translate(${W / 2 - 200 * k} ${cy - 210 * k}) scale(${0.78 * k})`}>
        <g transform={`translate(256 208) scale(${heart}) translate(-256 -208)`}>
          <path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill={C.sun} />
        </g>
        <path d="M84 404 C 150 340, 200 470, 256 404 S 362 340, 428 404" fill="none" stroke={C.olive} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={branch} />
      </g>
      <g opacity={txt} transform={`translate(0 ${10 * (1 - txt)})`} fontFamily={FONT.body} textAnchor="middle">
        <text x={W / 2} y={cy + 240 * k} fontFamily={FONT.display} fontWeight={800} fontSize={86 * k} fill={C.ink} letterSpacing={-2}>{link}</text>
        <text x={W / 2} y={cy + 320 * k} fontWeight={500} fontSize={44 * k} fill={C.muted}>Ask Aphrodite, tap the orb</text>
        <text x={W / 2} y={cy + 420 * k} fontWeight={600} fontSize={40 * k} fill={C.ink}>Cyprus, answered for where you are right now.</text>
        {credit.split(" · ").map((c, i, a) => <text key={i} x={W / 2} y={H - (70 + 36 * (a.length - 1 - i)) * k} fontSize={26 * k} fill={C.muted}>{c}</text>)}
      </g>
      <Cat x={W - 170 * k} y={H - 190 * k} s={2.2 * k} ink={C.muted} blink={(f - from) % 50 > 44} />
    </g>
  );
};
