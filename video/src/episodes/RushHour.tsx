import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, life, mix, seg, T } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Island, ISLAND_W } from "../kit/island";
import { Cat } from "../kit/cast";
import { Caption } from "../kit/Caption";
import { EndCard } from "../kit/EndCard";
import day from "../data/bus_day.json";
import ep from "./i01-rush-hour.json";

type Stop = [number, number, number[]];
const STOPS = day.stops as Stop[];
const START = 240, END = 1740; // 04:00 to 05:00 the next morning (the whole service day), in minutes
const D0 = 75, D1 = 975;      // the day plays over 30 seconds

/** Index of the last departure at or before m. */
const lastAt = (a: number[], m: number) => { let lo = 0, hi = a.length - 1, r = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (a[mid] <= m) { r = mid; lo = mid + 1; } else hi = mid - 1; } return r; };
const ALL = STOPS.flatMap((s) => s[2]).sort((a, b) => a - b);
const hhmm = (m: number) => { const x = Math.floor(m) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

/**
 * The island in 40 seconds, 01: one Wednesday of scheduled buses. Every dot is a stop; it lights when a bus is due there.
 * Data: bus_day.json, built from the official timetable feeds (see i01-rush-hour.json for the source line).
 */
export const RushHour = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const tall = H > W;
  const m = START + (END - START) * Math.min(1, Math.max(0, (f - D0) / (D1 - D0)));
  // day clock: night until 06:30, paper by 08:00, dusk from 16:30 (sunset in December), night by 18:00
  const light = Math.min(seg(m, 390, 480), 1 - seg(m, 990, 1080));
  const bg = mix(C.night, C.paper, light), ink = mix(C.nightInk, C.ink, light), muted = mix(C.nightMuted, C.muted, light);
  const dot = mix("#7FA6F5", C.accent, light);
  const iw = tall ? W * 0.94 : W * 0.62, ix = tall ? W * 0.03 : W * 0.04, iy = tall ? H * 0.33 : H * 0.12;
  const k = iw / ISLAND_W;
  const count = lastAt(ALL, m) + 1;
  const mapO = life(f, D0 - 15, D1 + 60, T.slow, T.slow);
  const hook = life(f, 0, D0 + 5, T.quick, T.slow);
  const tx = tall ? W / 2 : W * 0.83;
  const anchor = "middle";

  // the phone push into a real stop page
  const P0 = D1 + 45, P1 = 1110;
  const push = seg(f, P0, P0 + 24);
  const pw = tall ? 720 : 470, ph = pw * 2.02, kp = pw / 390;
  const scroll = 60 + 300 * seg(f, P0 + 40, P0 + 90);

  return (
    <AbsoluteFill style={{ background: f >= P1 ? C.paper : bg }}>
      <Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <g opacity={hook} fontFamily={FONT.display} textAnchor="middle">
          <text x={W / 2} y={H * 0.42} fontWeight={800} fontSize={tall ? 76 : 84} fill={C.nightInk} letterSpacing={-2}>{ep.hook[0]}</text>
          <text x={W / 2} y={H * 0.42 + (tall ? 110 : 100)} fontWeight={700} fontSize={tall ? 56 : 50} fill={C.nightMuted}>{ep.hook[1]}</text>
        </g>
        <g opacity={mapO}>
          <Island x={ix} y={iy} w={iw} stroke={muted} sw={2.5} />
          {STOPS.map(([x, y, t], i) => {
            const j = lastAt(t, m);
            const age = j < 0 ? 99 : m - t[j];
            const o = age < 10 ? 1 - age / 10 : 0;
            return <circle key={i} cx={ix + x * k} cy={iy + y * k} r={o > 0 ? 2.2 + 3.2 * o : 1.4} fill={dot} opacity={o > 0 ? 0.35 + 0.65 * o : 0.18} />;
          })}
          <g fontFamily={FONT.display} textAnchor={anchor}>
            <text x={tx} y={tall ? H * 0.17 : H * 0.36} fontWeight={800} fontSize={tall ? 200 : 170} fill={ink} letterSpacing={-6} style={{ fontVariantNumeric: "tabular-nums" }}>{hhmm(m)}</text>
            <text x={tx} y={(tall ? H * 0.17 : H * 0.36) + 72} fontFamily={FONT.body} fontWeight={600} fontSize={tall ? 40 : 32} fill={muted}>{ep.dayLabel}</text>
            <text x={tx} y={tall ? H * 0.8 : H * 0.62} fontWeight={800} fontSize={tall ? 110 : 96} fill={ink} style={{ fontVariantNumeric: "tabular-nums" }}>{count.toLocaleString("en-GB")}</text>
            <text x={tx} y={(tall ? H * 0.8 : H * 0.62) + 60} fontFamily={FONT.body} fontWeight={500} fontSize={38} fill={muted}>{ep.counter}</text>
          </g>
          <text x={W - 36} y={H - 36} textAnchor="end" fontFamily={FONT.body} fontSize={22} fill={muted}>{ep.mapCredit}</text>
        </g>
        {ep.moments.map((x, i) => {
          const a = D0 + ((x.at - START) / (END - START)) * (D1 - D0);
          return <Caption key={i} f={f} from={a} to={a + x.hold} lines={x.say.split("|")} x={tall ? W / 2 : W * 0.83} y={tall ? H * 0.865 : H * 0.72} dark={light < 0.5} size={tall ? 50 : 40} />;
        })}
        <Caption f={f} from={D1 + 4} to={P0 + 6} lines={ep.total.split("|")} x={W / 2} y={tall ? H * 0.865 : H * 0.8} size={tall ? 50 : 44} />
      </svg>

      {push > 0 && f < P1 + 4 ? (
        <div style={{ position: "absolute", left: W / 2 - pw / 2, top: H / 2 - ph / 2 + (tall ? 40 : 20), width: pw, height: ph, transform: `scale(${0.1 + 0.9 * push})`, opacity: 1 - seg(f, P1 - 6, P1 + 4) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: C.paper, border: `6px solid ${C.ink}`, overflow: "hidden" }}>
            <Img src={staticFile("capture/stop-full.png")} style={{ position: "absolute", left: 0, top: -scroll * kp, width: pw }} />
          </div>
        </div>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={life(f, P0 + 20, P1, T.slow, T.slow)}>
          <rect x={W / 2 - 340} y={tall ? 50 : 14} width={680} height={60} rx={30} fill={C.ink} />
          <text x={W / 2} y={(tall ? 50 : 14) + 40} textAnchor="middle" fontFamily={FONT.body} fontWeight={600} fontSize={28} fill={C.paper}>{ep.captureLabel}</text>
        </g>
        <Cat x={tall ? W * 0.83 : W * 0.6} y={tall ? H * 0.31 : H * 0.2} s={1.6} ink={muted} blink={f % 80 > 74} tail={Math.sin(f / 11) * 4} />
        <EndCard f={f} from={P1} W={W} H={H} link={ep.link} credit={ep.credit} />
      </svg>
    </AbsoluteFill>
  );
};
