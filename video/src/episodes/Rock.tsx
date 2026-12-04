import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, life, mix, seg, T } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Cat, Orb, Person } from "../kit/cast";
import { Caption } from "../kit/Caption";
import { EndCard } from "../kit/EndCard";
import ep from "./s02-aphrodites-rock.json";

/** Line timings in frames (30 fps). Re-timed to Pearl's recording once it arrives. */
export const LINES: [number, number][] = [[18, 138], [150, 252], [264, 450], [462, 528], [540, 630], [654, 720]];
export const DUR = 780;

const SUN = "#F29A2E", SKY_TOP = "#F7D9B0", SKY_LOW = "#F6B76B", SEA = "#2C6E9E", SEA_DEEP = "#1F4F78", SAND = "#E9E2D3";

/** Stumped 02, "Aphrodite's Rock": when to leave the beach for the last bus before dark. */
export const Rock = ({ vo }: { vo?: string }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const tall = H / W > 1.5;
  const Y = (p: number) => H * p;
  const horizon = Y(tall ? 0.46 : 0.44);
  const shore = Y(tall ? 0.66 : 0.7);
  // golden hour slides towards dusk across the film
  const dusk = seg(f, 0, 640);
  const skyTop = mix(SKY_TOP, "#C98B7A", dusk * 0.7), skyLow = mix(SKY_LOW, "#E0784A", dusk * 0.8);
  const sunY = horizon - 120 + 150 * seg(f, 0, 700);
  const [L1, L2, L3, L4, L5] = LINES;

  // the phone push into the real beach page (Leaving by bus)
  const P0 = L3[0] - 6, P1 = L4[1] + 4;
  const push = seg(f, P0, P0 + 22);
  const pw = tall ? 640 : 520, ph = pw * 2.02, k = pw / 390;
  const scroll = 640 + 70 * seg(f, P0 + 30, P0 + 90);
  const ring = seg(f, L4[0], L4[0] + T.slow);
  const rowTop = 822, rowH = 120; // "Leave by 16:45" row on the captured page, CSS px

  const waves = (y0: number, amp: number, n: number, color: string, w: number, speed: number) =>
    Array.from({ length: n }, (_, i) => {
      const y = y0 + i * ((shore - horizon) / n);
      const ph0 = f * speed + i * 1.7;
      let d = `M0 ${y}`;
      for (let x = 0; x <= W; x += 40) d += ` L${x} ${y + Math.sin(x / 70 + ph0) * amp * (0.4 + i / n)}`;
      return <path key={i} d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={0.25 + 0.5 * (i / n)} />;
    });

  const scene = life(f, 0, P0 + 24, 1, T.slow) + life(f, P1 - 6, L5[1] + 30, T.slow, T.slow);
  const walking = seg(f, P1, L5[1]);
  const coupleX = W * (0.3 + 0.08 * walking), coupleY = shore + Y(0.12) - Y(0.08) * walking;
  const busX = W * 1.15 - W * 0.5 * seg(f, L5[0] + 10, L5[0] + 40);
  const typed = ep.ask.slice(0, Math.max(0, Math.floor((f - L2[0] - 34) / 1.5)));

  return (
    <AbsoluteFill style={{ background: skyTop }}>
      <Fonts />
      <Audio src={staticFile("audio/waves.wav")} volume={(fr) => 0.55 - 0.3 * seg(fr, P0, P0 + 20) + 0.3 * seg(fr, P1 - 6, P1 + 10) - 0.4 * seg(fr, 640, 700)} />
      {vo ? <Audio src={staticFile(vo)} /> : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyLow} /></linearGradient>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(SEA_DEEP, "#6A4E6E", dusk * 0.4)} /><stop offset="1" stopColor={mix(SEA, "#B9755E", dusk * 0.3)} /></linearGradient>
          <clipPath id="skyclip"><rect width={W} height={horizon} /></clipPath>
        </defs>
        <g opacity={Math.min(1, scene)}>
          <rect width={W} height={horizon} fill="url(#sky)" />
          {/* the sun: later it becomes Aphrodite's orb */}
          <g clipPath="url(#skyclip)"><circle cx={W * 0.68} cy={sunY} r={tall ? 92 : 80} fill={SUN} /></g>
          <rect y={horizon} width={W} height={shore - horizon} fill="url(#sea)" />
          {/* sun path on the water */}
          {Array.from({ length: 9 }, (_, i) => {
            const y = horizon + 14 + i * ((shore - horizon - 20) / 9);
            const w = 140 - i * 6 + Math.sin(f / 7 + i) * 26;
            return <rect key={i} x={W * 0.68 - w / 2} y={y} width={w} height={6} rx={3} fill={SUN} opacity={0.75 - i * 0.06} />;
          })}
          {waves(horizon + 24, 6, 7, "#FFFFFF", 3, 0.05)}
          {/* Petra tou Romiou: the sea stack, drawn in the house line */}
          <g transform={`translate(${W * 0.3} ${horizon + (shore - horizon) * 0.55}) scale(${tall ? 1.15 : 1})`}>
            <path d="M-120 0 C-118 -60 -96 -120 -60 -150 C-34 -172 -6 -178 18 -160 C44 -142 70 -96 84 -52 C92 -24 98 -8 104 0 Z" fill={mix("#D9C3A5", "#9C7B6E", dusk * 0.5)} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-40 -120 C-30 -100 -20 -70 -26 -30" fill="none" stroke={C.ink} strokeWidth={3} opacity={0.5} />
            <path d={`M-140 6 Q-20 ${-6 + Math.sin(f / 8) * 4} 124 6`} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.8} />
            <Cat x={60} y={-58} s={1.2} ink={C.ink} blink={f % 70 > 64} tail={Math.sin(f / 10) * 3} />
          </g>
          {/* the beach: pebbles and the shoreline foam */}
          <rect y={shore} width={W} height={H - shore} fill={mix(SAND, "#D9B79C", dusk * 0.5)} />
          <path d={`M0 ${shore} ${Array.from({ length: 28 }, (_, i) => `L${(i * W) / 27} ${shore + 8 + Math.sin(i * 1.3 + f / 9) * 7}`).join(" ")} L${W} ${shore}`} fill="#FFFFFF" opacity={0.85} />
          {Array.from({ length: 60 }, (_, i) => {
            const x = (i * 197) % W, y = shore + 40 + ((i * 131) % Math.max(1, H - shore - 60));
            return <ellipse key={i} cx={x} cy={y} rx={8 + (i % 4) * 3} ry={5 + (i % 3) * 2} fill="none" stroke={C.ink} strokeWidth={2} opacity={0.18} />;
          })}
          {/* the road and the stop, up the beach */}
          <g opacity={life(f, P1, L5[1] + 30, T.slow, T.slow)}>
            <rect x={W * 0.5} y={shore + Y(0.02)} width={W * 0.5} height={22} fill={C.ink} opacity={0.75} />
            <g transform={`translate(${W * 0.58} ${shore + Y(0.02)})`} stroke={C.ink} strokeWidth={5} strokeLinecap="round">
              <path d="M0 0 L0 -120" />
              <rect x={-26} y={-160} width={52} height={40} rx={8} fill={C.paper} />
              <text x={0} y={-131} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={22} fill={C.ink} stroke="none">BUS</text>
            </g>
            <g transform={`translate(${busX} ${shore + Y(0.02) - 4})`} stroke={C.ink} strokeWidth={5} strokeLinejoin="round">
              <rect x={0} y={-118} width={300} height={110} rx={18} fill={C.paper} />
              {[24, 96, 168].map((x) => <rect key={x} x={x} y={-100} width={56} height={44} rx={6} fill={C.accentSoft} />)}
              <rect x={236} y={-100} width={46} height={30} rx={5} fill={C.accent} stroke="none" />
              <text x={259} y={-78} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={20} fill="#FFFFFF" stroke="none">631</text>
              <circle cx={64} cy={-6} r={18} fill={C.ink} /><circle cx={236} cy={-6} r={18} fill={C.ink} />
            </g>
          </g>
          {/* the couple */}
          <Person x={coupleX} y={coupleY} s={tall ? 2 : 1.6} expr={f < L2[0] + 30 ? "curious" : f > P1 ? "relieved" : "neutral"} pose={f > L2[0] + 20 && f < P0 ? "phone" : "stand"} walk={walking > 0 && walking < 1 ? f / 3.5 : undefined} />
          <Person x={coupleX + 120} y={coupleY} s={tall ? 1.9 : 1.5} hat="none" fill={C.paper} expr={f > P1 ? "delighted" : "neutral"} walk={walking > 0 && walking < 1 ? f / 3.5 + 1.5 : undefined} />
        </g>

        {/* the clock chip */}
        <g opacity={life(f, 6, L2[0], T.slow, T.slow)} fontFamily={FONT.display}>
          <rect x={W / 2 - 230} y={Y(tall ? 0.15 : 0.1)} width={460} height={150} rx={36} fill={C.paper} opacity={0.92} />
          <text x={W / 2} y={Y(tall ? 0.15 : 0.1) + 96} textAnchor="middle" fontWeight={800} fontSize={96} fill={C.ink} letterSpacing={-3}>{ep.clock}</text>
        </g>

        {/* she asks; the sun's reflection rises as the orb */}
        {(() => {
          const o = life(f, L2[0] + 26, P0 + 8, T.slow, T.slow);
          if (o <= 0) return null;
          const rise = seg(f, L2[0] + 26, L2[0] + 56);
          const oy = horizon + 80 - (horizon + 80 - Y(tall ? 0.3 : 0.27)) * rise;
          return (
            <g opacity={o}>
              <rect x={W * 0.08} y={Y(tall ? 0.2 : 0.14)} width={W * 0.84} height={116} rx={58} fill={C.paper} stroke={SUN} strokeWidth={3} />
              <text x={W * 0.08 + 56} y={Y(tall ? 0.2 : 0.14) + 74} fontFamily={FONT.body} fontWeight={500} fontSize={46} fill={C.ink}>{typed}{f % 20 < 10 && typed.length < ep.ask.length ? "|" : ""}</text>
              <Orb x={W * 0.68} y={oy} s={2} color={SUN} breathe={0.5 + 0.5 * Math.sin(f / 5)} />
            </g>
          );
        })()}

        <Caption f={f} from={L1[0]} to={L1[1]} lines={ep.lines[0].say.split("|")} x={W / 2} y={Y(tall ? 0.3 : 0.26)} size={tall ? 52 : 44} />
        <Caption f={f} from={L2[0]} to={L2[1]} lines={ep.lines[1].say.split("|")} x={W / 2} y={Y(tall ? 0.3 : 0.26)} size={tall ? 52 : 44} />
        <Caption f={f} from={L5[0]} to={L5[1]} lines={ep.lines[4].say.split("|")} x={W / 2} y={Y(tall ? 0.2 : 0.12)} size={tall ? 52 : 44} dark />
      </svg>

      {/* the real page */}
      {push > 0 && f < P1 + 8 ? (
        <div style={{ position: "absolute", left: W / 2 - pw / 2, top: Y(tall ? 0.5 : 0.5) - ph / 2, width: pw, height: ph, transform: `translate(${(1 - push) * (W * 0.18)}px, ${(1 - push) * -Y(0.18)}px) scale(${0.08 + 0.92 * push})`, opacity: 1 - seg(f, P1 - 6, P1 + 8) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 64, background: C.paper, border: `6px solid ${C.ink}`, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.25)" }}>
            <Img src={staticFile("capture/rock-full.png")} style={{ position: "absolute", left: 0, top: -scroll * k, width: pw }} />
            {ring > 0 ? <div style={{ position: "absolute", left: 18 * k, top: (rowTop - scroll) * k, width: 354 * k, height: rowH * k, borderRadius: 18 * k, border: `${5}px solid ${SUN}`, opacity: ring, transform: `scale(${1.04 - 0.04 * ring})` }} /> : null}
          </div>
        </div>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={life(f, P0 + 20, P1, T.slow, T.slow)}>
          <rect x={W / 2 - 360} y={Y(tall ? 0.125 : 0.03)} width={720} height={60} rx={30} fill={C.ink} />
          <text x={W / 2} y={Y(tall ? 0.125 : 0.03) + 40} textAnchor="middle" fontFamily={FONT.body} fontWeight={600} fontSize={27} fill={C.paper}>{ep.captureLabel}</text>
        </g>
        <Caption f={f} from={L3[0] + 20} to={L3[1]} lines={ep.lines[2].say.split("|")} x={W / 2} y={Y(tall ? 0.6 : 0.66)} size={tall ? 48 : 40} dark />
        <Caption f={f} from={L4[0]} to={L4[1] + 6} lines={[ep.lines[3].say]} x={W / 2} y={Y(tall ? 0.6 : 0.66)} size={tall ? 56 : 46} />
        <EndCard f={f} from={L5[1] + 10} W={W} H={H} link={ep.link} credit={ep.credit} />
      </svg>
    </AbsoluteFill>
  );
};
