import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, life, seg, smooth, T } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Orb } from "../kit/cast";
import { EndCard } from "../kit/EndCard";
import { Phone } from "../kit/Phone";
import { Bus, FinikoudesBase, KioskAndShelter, Lamp, lightAt, Mini, Palm, Sunbed, Umbrella, UMBRELLAS, WORLD } from "../kit/finikoudes";
import ep from "./a01-finikoudes.json";

/** Line windows in frames at 30 fps: [start, end]. Re-timed to Pearl's recording when it arrives. */
export const LINES: [number, number][] = [[15, 135], [150, 240], [255, 335], [345, 480], [492, 590], [605, 780], [795, 875], [890, 960]];
export const DUR = 1020;
const END = 945;

/** Piecewise keyframes with the site's ease between them. */
const kf = (f: number, keys: [number, number][]) =>
  interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m) % 60).padStart(2, "0")}`;

const BED: [number, number] = [496, 1140];
const TABLE: [number, number] = [324, 1690];
/** Familiar names along the seafront road (Athinon Avenue), north to south, with the walk from Lou's sunbed. */
const EATS = ep.eats as { n: string; walk: number; x: number }[];
const STOP: [number, number] = [822, 1404];

/** One caption row: the story clock in a dark pill, then the line. */
const Line = ({ f, from, to, clock, lines, top = 1262 }: { f: number; from: number; to: number; clock: string; lines: string[]; top?: number }) => {
  const o = seg(f, from, from + T.quick) * (1 - seg(f, to - T.quick, to));
  if (o <= 0) return null;
  const rise = 12 * (1 - seg(f, from, from + T.quick));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: top + rise, display: "flex", justifyContent: "center", alignItems: "stretch", gap: 12, opacity: o }}>
      <div style={{ background: C.ink, color: C.paper, borderRadius: 26, padding: "0 24px", display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: 46, fontVariantNumeric: "tabular-nums", letterSpacing: -1 }}>{clock}</div>
      <div style={{ background: C.paper, color: C.ink, borderRadius: 26, padding: "16px 28px", fontFamily: FONT.display, fontWeight: 700, fontSize: 46, lineHeight: 1.18, letterSpacing: -0.5, border: `2px solid ${C.ink}`, whiteSpace: "pre" }}>{lines.join("\n")}</div>
    </div>
  );
};

/** Advert 01: a sunny winter day on Finikoudes, the last day before the flight. */
export const Finikoudes = ({ vo }: { vo?: string }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const [L1, L2, L3, L4, L5, L6, L7] = LINES;

  // story clock, in minutes
  const clock = kf(f, [[0, 690], [250, 694], [L4[0] - 10, 696], [L4[0] + 50, 785], [L5[0], 800], [L5[1], 950], [L7[1], 952], [900, 970], [935, 986]]);
  const light = lightAt(clock);

  // camera: scale, the world point in focus, and where it sits on screen
  const P4 = L4[0] + 66; // the phone comes up after the pan along the cafes
  const s = kf(f, [[0, 1.5], [110, 1], [195, 1], [250, 1.6], [L4[0] - 12, 1.6], [L4[0] + 12, 1.5], [P4 - 6, 1.5], [P4 + 14, 1.6], [L5[0], 1.6], [L5[0] + 80, 1.5], [L6[0] - 14, 1.5], [L6[0] + 6, 1.6], [L7[0] - 10, 1.6], [L7[0] + 40, 1.28], [880, 1.28], [930, 1.45]]);
  const wx = kf(f, [[0, 560], [110, 540], [195, 540], [250, 500], [L4[0] - 12, 500], [L4[0] + 14, 420], [L4[0] + 30, 420], [P4 - 6, 1010], [P4 + 16, 380], [L5[0], 380], [L5[0] + 80, 520], [L7[0] - 10, 500], [L7[0] + 40, 560], [880, 560], [930, 720]]);
  const wy = kf(f, [[0, 640], [110, 960], [195, 960], [250, 1110], [L4[0] - 12, 1110], [L4[0] + 12, 1650], [L5[0], 1650], [L5[0] + 80, 1120], [L7[0] - 10, 1110], [L7[0] + 40, 1120], [880, 1120], [930, 1440]]);
  const sy = kf(f, [[0, 1000], [110, 960], [195, 960], [250, 1530], [L4[0] - 12, 1530], [L4[0] + 12, 1180], [P4 - 8, 1180], [P4 + 14, 1540], [L5[0], 1540], [L5[0] + 80, 1150], [L6[0] - 14, 1150], [L6[0] + 6, 1530], [L7[0] - 10, 1530], [L7[0] + 40, 1130], [880, 1130], [930, 1300]]);
  const cam = `translate(${540 - wx * s} ${sy - wy * s}) scale(${s})`;
  const toScreen = (x: number, y: number) => [540 + (x - wx) * s, sy + (y - wy) * s] as const;

  // Lou's day
  const a0 = L4[0] - 14, a1 = L4[0] + 46, b0 = L5[0] + 6, b1 = L5[0] + 84, c0 = 882, c1 = 930;
  const lou = (() => {
    const mid: [number, number] = [640, 1380];
    const path = (p: number, A: [number, number], B: [number, number]) => p < 0.5
      ? [A[0] + (mid[0] - A[0]) * p * 2, A[1] + (mid[1] - A[1]) * p * 2]
      : [mid[0] + (B[0] - mid[0]) * (p * 2 - 1), mid[1] + (B[1] - mid[1]) * (p * 2 - 1)];
    const lin = (a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
    if (f < a0) return { p: BED, sit: true };
    if (f < a1) return { p: path(lin(a0, a1), BED, TABLE), walk: true };
    if (f < b0) return { p: TABLE, sit: true };
    if (f < b1) return { p: path(lin(b0, b1), TABLE, BED), walk: true };
    if (f < c0) return { p: BED, sit: true };
    if (f < c1) { const p = lin(c0, c1); return { p: [BED[0] + (STOP[0] - BED[0]) * p, BED[1] + (STOP[1] - BED[1]) * p], walk: true }; }
    return { p: STOP, gone: seg(f, 946, 956) };
  })() as { p: [number, number]; sit?: boolean; walk?: boolean; gone?: number };
  const [lsx, lsy] = toScreen(lou.p[0], lou.p[1] - 50);
  const busX = kf(f, [[896, -520], [936, 590], [960, 590], [1005, 1500]]);

  const cardOn = (f >= L3[0] && f < L3[1] + 6) || (f >= P4 && f < L4[1]) || (f >= L6[0] && f < L6[1]);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const depth = <T,>(arr: T[], y: (t: T) => number) => [...arr].sort((p, q) => y(p) - y(q));

  // strollers on the promenade: [start x, y, speed, scale]
  const walkers: [number, number, number, number][] = [[-80, 1290, 0.9, 1.5], [1200, 1340, -0.7, 1.6], [300, 1450, 0.6, 1.7], [900, 1262, -0.5, 1.45], [-300, 1420, 0.75, 1.65]];

  return (
    <AbsoluteFill style={{ background: "#8FC6EA" }}>
      <Fonts />
      <Audio src={staticFile("audio/waves.wav")} volume={(fr) => 0.5 - 0.42 * seg(fr, 910, 990)} />
      {vo ? <Audio src={staticFile(vo)} /> : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <g transform={cam}>
          <FinikoudesBase f={f} clock={clock} light={light} />
          {/* the flight tonight: a plane crosses the winter sky */}
          {(() => {
            const p = (f - L2[0] + 6) / 100;
            if (p < 0 || p > 1.2) return null;
            const x = 1250 - p * 1500, y = 318 - p * 90;
            return (
              <g>
                <path d={`M${x + 26} ${y + 2} L${Math.min(1300, x + 420)} ${y + 2 + (Math.min(1300, x + 420) - x - 26) * 0.06}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
                <g transform={`translate(${x} ${y}) rotate(-3.5)`} fill="#FFFFFF" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round">
                  <path d="M-30 0 Q-34 -4 -24 -5 L22 -5 Q30 -4 30 0 Q30 3 22 3 L-24 3 Q-32 3 -30 0 Z" />
                  <path d="M-2 -4 L14 -20 L20 -20 L10 -4 Z M-2 2 L14 16 L20 16 L10 2 Z M22 -5 L30 -16 L34 -16 L30 -4 Z" />
                </g>
              </g>
            );
          })()}
          {/* umbrellas and the people under them, far rows first */}
          {depth(UMBRELLAS, (u) => u[1]).map(([x, y, sc], i) => <Umbrella key={i} x={x} y={y} s={sc} light={light} closed={(i * 7) % 11 === 0} />)}
          <Sunbed x={BED[0] - 8} y={BED[1] - 4} s={1.15} />
          {[[470, 1126, 1.3], [1010, 1052, 1.15], [860, 990, 1], [356, 1056, 1.15]].map(([x, y, sc], i) => <g key={i}><Sunbed x={x} y={y} s={sc * 0.85} /><Mini x={x + 4} y={y - 4} s={sc} sit light={light} flip={i % 2 === 0} /></g>)}
          <Mini x={212} y={1150} s={1.5} light={light} wave={f / 4} /><Mini x={318} y={1128} s={1.45} light={light} flip walk={f / 3} />
          {/* palms along the beach edge */}
          {[-330, -170, -20, 130, 300, 420, 610, 905, 1050, 1210, 1380].map((x, i) => <Palm key={i} x={x} y={WORLD.prom + 26 + (i % 3) * 8} h={176 + (i * 37) % 60} r={56 + (i * 13) % 16} f={f} i={i} light={light} />)}
          {[-250, 60, 360, 660, 960, 1260].map((x, i) => <Lamp key={i} x={x} y={WORLD.prom + 44} s={1.05} lit={seg(clock, 955, 975)} />)}
          <KioskAndShelter light={light} f={f} />
          {/* waiting at the stop, strolling the promenade */}
          <Mini x={762} y={1396} s={1.5} sit light={light} /><Mini x={880} y={1408} s={1.55} light={light} flip />
          {walkers.map(([x0, y, v, sc], i) => { const x = ((x0 + f * v * 2.2 + 2400) % 2000) - 400; return <Mini key={i} x={x} y={y} s={sc} light={light} walk={f / 3 + i} flip={v < 0} />; })}
          {[-140, 200, 520, 1010, 1330].map((x, i) => <Palm key={i} x={x} y={WORLD.road - 12} h={210 + (i * 29) % 50} r={66} f={f} i={i + 20} light={light} />)}
          {[40, 640, 1160].map((x, i) => <Lamp key={i} x={x} y={WORLD.road - 4} s={1.2} lit={seg(clock, 955, 975)} />)}
          {busX > -510 && busX < 1490 ? <Bus x={busX} y={WORLD.road + 96} s={1.25} light={light} /> : null}
          {/* Lou */}
          {lou.gone !== undefined && lou.gone >= 1 ? null : (
            <g opacity={1 - (lou.gone ?? 0)}>
              {f > 110 && f < 250 ? <circle cx={lou.p[0]} cy={lou.p[1] - 26} r={30 + 34 * ((f / 34) % 1)} fill="none" stroke={C.sun} strokeWidth={4} opacity={1 - ((f / 34) % 1)} /> : null}
              <Mini x={lou.p[0]} y={lou.p[1]} s={1.75} lou sit={lou.sit} walk={lou.walk ? f / 2.6 : undefined} light={light} flip={f >= b0 && f < b1} />
            </g>
          )}
          {/* golden hour */}
          <rect x={-800} y={-1000} width={2700} height={3600} fill="#FFC27A" opacity={0.13 * light.warm} style={{ mixBlendMode: "multiply" }} />
          {/* foreground palms frame the bottom */}
          <g opacity={1 - seg(wy, 1300, 1500)}>
            <Palm x={30} y={2030} h={330} r={150} f={f} i={31} light={{ ...light, sx: 0, sy: 0 }} big />
            <Palm x={1040} y={2060} h={320} r={160} f={f} i={33} light={{ ...light, sx: 0, sy: 0 }} big />
          </g>
          {/* lunch: names you know along the seafront road, each with the walk from Lou's sunbed */}
          {f >= L4[0] && f < P4 + 10 ? EATS.map((e, i) => {
            const at = L4[0] + 14 + i * 10;
            const o = seg(f, at, at + 10) * (1 - seg(f, P4 - 4, P4 + 8));
            if (o <= 0) return null;
            const up = i % 2 ? 150 : 92, wLabel = Math.max(e.n.length * 13.5 + 36, 150);
            return (
              <g key={i} opacity={o} transform={`translate(${e.x} ${WORLD.cafes + 96 - 10 * o})`}>
                <path d={`M0 0 L0 ${-up + 30}`} stroke={C.ink} strokeWidth={2.5} />
                <circle r={11} fill="#B4462B" stroke="#FFFFFF" strokeWidth={3} /><circle r={3.6} fill="#FFFFFF" />
                <rect x={-wLabel / 2} y={-up - 34} width={wLabel} height={66} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={2.5} />
                <text x={0} y={-up - 6} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={23} fill={C.ink}>{e.n}</text>
                <text x={0} y={-up + 18} textAnchor="middle" fontFamily={FONT.body} fontWeight={600} fontSize={17} fill={C.muted}>{e.walk} min walk</text>
              </g>
            );
          }) : null}
        </g>

        {/* the line from Lou's phone to the answer */}
        {cardOn ? (() => {
          const a = f >= L6[0] ? L6[0] : f >= P4 ? P4 : L3[0];
          const d = seg(f, a + 4, a + 18);
          return (
            <g>
              <path d={`M${lsx} ${lsy} Q${lsx} ${(lsy + 1250) / 2} 540 1262`} fill="none" stroke={C.sun} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
              <g opacity={d}><Orb x={lsx} y={lsy} s={0.8} color={C.sun} breathe={pulse} /></g>
            </g>
          );
        })() : null}

        {/* opening title */}
        <g opacity={life(f, 8, L2[0] - 6, 14, T.slow)} textAnchor="middle" fontFamily={FONT.display}>
          <text x={540} y={392} fontWeight={800} fontSize={112} fill={C.ink} letterSpacing={-4}>{ep.title[0]}</text>
          <text x={540} y={500} fontWeight={800} fontSize={112} fill={C.sun} letterSpacing={-4} opacity={seg(f, 40, 54)}>{ep.title[1]}</text>
        </g>
      </svg>

      {[
        { from: L3[0], to: L3[1] + 6, src: "capture/fin/p-weather.png", head: "capture/fin/p-weather-head.png", scroll: kf(f, [[L3[0] + 8, 318], [L3[0] + 40, 392]]), ring: [18, 628, 354, 96, L3[0] + 44] },
        { from: P4, to: L4[1], src: "capture/fin/p-ocean.png", head: "capture/fin/p-ocean-head.png", scroll: kf(f, [[P4 + 12, 0], [L4[1] - 8, 150]]), ring: null },
        { from: L6[0], to: L6[1], src: "capture/fin/p-leave.png", head: "capture/fin/p-leave-head.png", scroll: kf(f, [[L6[0] + 14, 1212], [L6[0] + 54, 1372]]), ring: [22, 1630, 346, 144, L6[0] + 60] },
      ].map((p, i) => {
        const o = life(f, p.from, p.to, T.slow, T.slow);
        if (o <= 0) return null;
        const up = seg(f, p.from, p.from + 14);
        return (
          <Phone key={i} x={190} y={238 + 60 * (1 - up)} src={p.src} head={p.head} scroll={p.scroll} clock={hhmm(clock)} opacity={o} scale={0.94 + 0.06 * up}>
            {p.ring ? (k, top) => <div style={{ position: "absolute", left: (p.ring as number[])[0] * k, top: top + (p.ring as number[])[1] * k, width: (p.ring as number[])[2] * k, height: (p.ring as number[])[3] * k, borderRadius: 16 * k, border: `6px solid ${C.sun}`, boxSizing: "border-box", opacity: seg(f, (p.ring as number[])[4], (p.ring as number[])[4] + 12) }} /> : undefined}
          </Phone>
        );
      })}

      <Line f={f} from={L2[0]} to={L2[1]} clock={hhmm(clock)} lines={[ep.lines[1].say]} top={900} />
      <Line f={f} from={L3[0]} to={L3[1] + 6} clock={hhmm(clock)} lines={[ep.lines[2].say]} />
      <Line f={f} from={L4[0]} to={L4[1]} clock={hhmm(clock)} lines={ep.lines[3].say.split("|")} top={f < P4 + 6 ? 760 : 1262} />
      <Line f={f} from={L5[0]} to={L5[1] + 8} clock={hhmm(clock)} lines={[ep.lines[4].say]} top={900} />
      <Line f={f} from={L6[0] + 8} to={L6[1]} clock={hhmm(clock)} lines={ep.lines[5].say.split("|")} />
      <Line f={f} from={L7[0]} to={L7[1]} clock={hhmm(clock)} lines={[ep.lines[6].say]} top={900} />

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <EndCard f={f} from={END} W={W} H={H} link={ep.link} credit={ep.credit} />
      </svg>
    </AbsoluteFill>
  );
};
