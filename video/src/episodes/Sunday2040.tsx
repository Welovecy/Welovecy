import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, life, mix, seg, T } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { Island, pinAt } from "../kit/island";
import { Cat, Child, Orb, Person } from "../kit/cast";
import { Caption } from "../kit/Caption";
import { EndCard } from "../kit/EndCard";
import ep from "./s01-sunday-2040.json";

/**
 * Stumped 01, "Sunday, 20:40". Every line and number comes from s01-sunday-2040.json, which names its source.
 * The phone shows a dated capture of the real page (rota for Sunday 6 December 2026).
 */
export const Sunday2040 = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const tall = H / W > 1.5;
  const Y = (p: number) => H * p;
  const night = C.night, ink = C.nightInk;

  // A: the moment. B: she asks. C: the map. D: the real page. E: the shop. F: end card.
  const A = [0, 96], B = [84, 186], Cm = [180, 282], D = [270, 516], E = [504, 606], F = 600;

  // phone push: grows from the Paphos pin to near full screen
  // the whole island draws, then the camera moves in on the Paphos district
  const ix0 = W * 0.08, iw0 = W * 0.84, iy0 = tall ? Y(0.36) : Y(0.3);
  const zp = seg(f, Cm[0] + 44, Cm[0] + 44 + 30), z = 1 + 1.7 * zp;
  const [fx, fy] = pinAt([34.9, 32.5], ix0, iy0, iw0);
  const [tx, ty] = [fx + (W * 0.42 - fx) * zp, fy + (Y(0.5) - fy) * zp];
  const iw = iw0 * z, ix = tx - (fx - ix0) * z, iy = ty - (fy - iy0) * z;
  const pins = ep.pharmacies.map((p) => pinAt(p.ll as [number, number], ix, iy, iw));
  const push = seg(f, D[0], D[0] + 24);
  const pw = (tall ? 760 : 560) , ph = pw * 2.02;
  const scaleP = 0.06 + 0.94 * push;
  const [ox, oy] = pins[0];
  const cx = ox + (W / 2 - ox) * push, cy = oy + ((tall ? Y(0.5) : Y(0.52)) - oy) * push;
  const cssW = 390, k = pw / cssW; // page CSS px to screen
  const scroll = 470 + (1213 + 48 + 40 - 560 - 470) * seg(f, D[0] + 60, D[0] + 150);
  const tap = seg(f, D[0] + 176, D[0] + 176 + T.slow);
  const fill = seg(f, D[0] + 18, D[0] + 18 + T.slow); // line art fills in as the real screen

  return (
    <AbsoluteFill style={{ background: night }}>
      <Fonts />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {/* A: the clock and the family */}
        <g opacity={life(f, A[0], A[1] + 90, 10, T.slow)}>
          <g opacity={life(f, A[0], A[1], 10, T.slow)} fontFamily={FONT.display} textAnchor="middle">
            <text x={W / 2} y={Y(tall ? 0.2 : 0.2)} fontWeight={800} fontSize={tall ? 170 : 140} fill={ink} letterSpacing={-5}>{ep.clock}</text>
            <text x={W / 2} y={Y(tall ? 0.2 : 0.2) + 80} fontFamily={FONT.body} fontWeight={600} fontSize={46} fill={C.nightMuted}>{ep.day} · {ep.placeName}</text>
          </g>
          <g transform={`translate(0 ${30 * (1 - seg(f, 6, 30))})`} opacity={seg(f, 6, 30) * (1 - seg(f, Cm[0], Cm[0] + T.slow))}>
            <Person x={W * 0.38} y={Y(tall ? 0.8 : 0.84)} s={tall ? 2.3 : 1.8} ink={ink} fill={night} hat={C.sunNight} expr={f < B[0] + 40 ? "worried" : "curious"} pose="phone" screen={f > B[0] ? mix(C.nightCard, C.sunNight, 0.5 * seg(f, B[0], B[0] + 20)) : C.nightCard} />
            <Child x={W * 0.6} y={Y(tall ? 0.8 : 0.84)} s={tall ? 2.3 : 1.8} ink={ink} fill={night} cough={f % 45 < 16 ? 1 : 0} />
            <Cat x={W * 0.84} y={Y(tall ? 0.8 : 0.84)} s={tall ? 2.2 : 1.7} ink={C.nightMuted} blink={f % 70 > 64} tail={Math.sin(f / 9) * 4} />
          </g>
        </g>
        <Caption f={f} from={18} to={52} lines={[ep.lines[0].say]} x={W / 2} y={Y(tall ? 0.32 : 0.33)} />
        <Caption f={f} from={52} to={B[0] + 4} lines={[ep.lines[1].say]} x={W / 2} y={Y(tall ? 0.32 : 0.33)} />

        {/* B: she asks; the orb answers only once asked */}
        {(() => {
          const typed = ep.ask.slice(0, Math.max(0, Math.floor((f - B[0] - 6) / 1.6)));
          const o = life(f, B[0], B[1], T.slow, T.slow);
          return o > 0 ? (
            <g opacity={o}>
              <rect x={W * 0.1} y={Y(tall ? 0.32 : 0.32)} width={W * 0.8} height={120} rx={60} fill={C.nightCard} stroke={C.sunNight} strokeWidth={3} />
              <text x={W * 0.1 + 60} y={Y(tall ? 0.32 : 0.32) + 76} fontFamily={FONT.body} fontWeight={500} fontSize={46} fill={ink}>{typed}{f % 20 < 10 ? "|" : ""}</text>
              <Orb x={W * 0.9 - 60} y={Y(tall ? 0.32 : 0.32) + 60} s={1.5} color={C.sunNight} breathe={seg(f, B[0] + 60, B[0] + 72) * (0.5 + 0.5 * Math.sin(f / 5))} />
            </g>
          ) : null;
        })()}

        {/* C: the coast draws, tonight's duty pharmacies pulse */}
        <g opacity={life(f, Cm[0], D[0] + 20, T.slow, T.slow)}>
          <Island x={ix} y={iy} w={iw} stroke={ink} sw={4} dash={1} offset={1 - seg(f, Cm[0], Cm[0] + 45)} />
          {pins.map(([px, py], i) => {
            const o = seg(f, Cm[0] + 70 + i * 8, Cm[0] + 82 + i * 8);
            const r = 26 + 34 * (((f - Cm[0]) / 30 + i * 0.4) % 1);
            return (
              <g key={i} opacity={o}>
                <circle cx={px} cy={py} r={r} fill="none" stroke={C.pharmNight} strokeWidth={3} opacity={1 - (r - 26) / 30} />
                <circle cx={px} cy={py} r={14} fill={C.pharmNight} />
                <text x={px + 30} y={py + 12} fontFamily={FONT.body} fontWeight={600} fontSize={44} fill={ink}>{ep.pharmacies[i].town}</text>
              </g>
            );
          })}
          <text x={W - 40} y={H - 40} textAnchor="end" fontFamily={FONT.body} fontSize={24} fill={C.nightMuted}>© OpenStreetMap contributors</text>
        </g>
        <Caption f={f} from={Cm[0] + 74} to={D[0] + 10} lines={ep.lines[2].say.split("|")} x={W / 2} y={Y(tall ? 0.16 : 0.1)} />
      </svg>

      {/* D: the phone push into the real page */}
      {push > 0 && f < E[0] + T.slow ? (
        <div style={{ position: "absolute", left: cx - pw / 2, top: cy - ph / 2, width: pw, height: ph, transform: `scale(${scaleP})`, transformOrigin: "50% 50%", opacity: 1 - seg(f, E[0] - 2, E[0] + T.slow) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 64, background: C.paper, border: `6px solid ${C.nightInk}`, overflow: "hidden" }}>
            {/* line-art stand-in, filled in by the real screen */}
            <div style={{ position: "absolute", inset: 0, opacity: 1 - fill }}>
              {[0.08, 0.13, 0.2].map((t, i) => <div key={i} style={{ position: "absolute", left: 44, top: ph * t, width: i ? pw * 0.5 : pw * 0.8, height: i ? 18 : 40, borderRadius: 9, background: C.line }} />)}
              <div style={{ position: "absolute", left: 44, right: 44, top: ph * 0.27, height: ph * 0.3, borderRadius: 30, border: `4px solid ${C.ink}` }} />
            </div>
            <Img src={staticFile("capture/pharm-full.png")} style={{ position: "absolute", left: 0, top: -scroll * k, width: pw, opacity: fill }} />
            {tap > 0 ? <div style={{ position: "absolute", left: (43 + 152) * k - 60, top: (1213 + 24 - scroll) * k - 60, width: 120, height: 120, borderRadius: 60, background: "rgba(255,255,255,.45)", transform: `scale(${0.4 + tap})`, opacity: 1 - tap }} /> : null}
          </div>
        </div>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={life(f, D[0] + 30, E[0], T.slow, T.slow)}>
          <rect x={W / 2 - 330} y={tall ? Y(0.035) : Y(0.025)} width={660} height={64} rx={32} fill={C.nightCard} />
          <text x={W / 2} y={(tall ? Y(0.035) : Y(0.025)) + 43} textAnchor="middle" fontFamily={FONT.body} fontWeight={600} fontSize={30} fill={ink}>{ep.captureLabel}</text>
        </g>

        {/* E: the shop window lights up */}
        {(() => {
          const o = life(f, E[0], F + 8, T.slow, T.slow);
          if (o <= 0) return null;
          const lit = seg(f, E[0] + 10, E[0] + 22);
          const bx = W * 0.5, by = Y(tall ? 0.66 : 0.72), sc = tall ? 1 : 0.8;
          const walk = (f - E[0]) / 4;
          const step = seg(f, E[0], E[1]);
          return (
            <g opacity={o}>
              <g transform={`translate(${bx} ${by}) scale(${sc})`}>
                <rect x={-260} y={-520} width={520} height={520} fill={C.night} stroke={ink} strokeWidth={5} />
                <rect x={-200} y={-380} width={250} height={300} fill={mix(C.night, "#FFE9B8", lit)} stroke={ink} strokeWidth={5} />
                <rect x={90} y={-380} width={110} height={380} fill={mix(C.night, "#FFE9B8", lit * 0.8)} stroke={ink} strokeWidth={5} />
                <g transform="translate(0 -455)">
                  <rect x={-34} y={-12} width={68} height={24} fill={mix(C.night, "#34C759", lit)} stroke={ink} strokeWidth={3} />
                  <rect x={-12} y={-34} width={24} height={68} fill={mix(C.night, "#34C759", lit)} stroke={ink} strokeWidth={3} />
                </g>
                <Cat x={150} y={0} s={1.6} ink={C.nightMuted} blink={f % 60 > 54} />
              </g>
              <Person x={W * (0.08 + 0.2 * step)} y={by + 160 * sc} s={2 * sc} ink={ink} fill={night} hat={C.sunNight} expr="relieved" walk={walk} />
              <Child x={W * (0.2 + 0.2 * step)} y={by + 160 * sc} s={2 * sc} ink={ink} fill={night} walk={walk + 1} />
            </g>
          );
        })()}
        <Caption f={f} from={E[0] + 14} to={F + 2} lines={ep.lines[3].say.split("|")} x={W / 2} y={Y(tall ? 0.16 : 0.1)} />

        <EndCard f={f} from={F} W={W} H={H} link={ep.link} credit={ep.credit} />
      </svg>
    </AbsoluteFill>
  );
};
