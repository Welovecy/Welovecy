import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, T, life, seg, smooth } from "../kit/brand";
import { Camera, Layer } from "../kit/depth";
import { Bus, Frappe } from "../kit/street";
import { Bambina, FarStreet, Neighbours, NearSide, Pergola, Planter, Posts, Road, Sky, Sofa, StopPylon } from "../kit/platon";
import { David, Maria, NEUTRAL, blinkAt, mixEmo, type Emo, type Pose } from "../kit/duo";
import lines from "./e02-lines.json";

/**
 * We Love Cyprus Original Shorts, Episode 2: "Siga Siga".
 * Sunday 6 Dec 2026, 09:35, Platon All Day Cafe, 1st April Avenue, Paralimni. The 102 (Paralimni, Pernera, Protaras,
 * Konnos, Cape Greco, Agia Napa) is timetabled at 09:47 from stop 40527 across the road, 50 m away: the official
 * timetable feed, and Dami filmed it there that morning. Phone screen: the real "Buses near you" card for that time
 * and place (public/capture/siga/stop-card.png). Platon and Bambina agreed to be shown.
 */
type Line = { who: "david" | "maria"; text: string; file: string; dur: number; env: number[] };
const LINES = lines as Line[];
const sec = (s: number) => Math.round(s * 30);
/** when each line starts, in seconds: the gaps are the comedy */
const AT = [2.6, 5.8, 8.1, 10.6, 14.6, 19.0, 23.35, 26.0, 30.1, 32.9, 34.5, 38.9, 40.5];
const END_AT = 43.4;
export const SIGA_DUR = sec(END_AT + 5.2);

const E = (brow: number, tilt: number, lid: number, smile: number, wide: number): Emo => ({ brow, tilt, lid, smile, wide });
/** how each face is set while that line is being said */
const EMO: Emo[] = [
  E(0.2, 0.7, 0, -0.3, 0.3), E(0, 0, 0.35, 0.5, 0), E(0.8, 0.9, 0, -0.4, 0.9), E(0.1, 0, 0.45, 0.65, 0), E(1, 1, 0, -0.6, 1),
  E(0.3, 0, 0.2, 0.4, 0), E(0.9, 0.3, 0, -0.1, 0.8), E(-0.3, -0.5, 0.55, -0.2, 0), E(0.8, -0.2, 0.3, 0.5, 0), E(0.3, 0.9, 0.1, -0.35, 0.2),
  E(0.2, 0, 0.3, 0.8, 0), E(0.5, 0, 0, 0.6, 0.3), E(0.1, 0, 0.5, 0.85, 0),
];
const REST: Record<"david" | "maria", Emo> = { david: E(0.2, 0.6, 0, -0.2, 0.2), maria: E(0, 0, 0.35, 0.5, 0) };
const speaking = (f: number) => LINES.findIndex((l, i) => f >= sec(AT[i]) && f < sec(AT[i]) + l.env.length);
const openOf = (who: "david" | "maria", f: number) => { const i = speaking(f); if (i < 0 || LINES[i].who !== who) return 0; const e = LINES[i].env, k = f - sec(AT[i]); return Math.min(1, (e[k] ?? 0) * 1.15); };
const emoOf = (who: "david" | "maria", f: number): Emo => {
  // ease into the line's face just before it, and hold it until this person's next line
  let cur = REST[who];
  for (let i = 0; i < LINES.length; i++) if (LINES[i].who === who) { const t = seg(f, sec(AT[i]) - 6, sec(AT[i]) + 4); if (t > 0) cur = mixEmo(cur, EMO[i], t); }
  return cur;
};
const ease = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [sec(a), sec(b)], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
const between = (f: number, a: number, b: number) => f >= sec(a) && f < sec(b);

/** The shots. Each is a crop of the same drawn place: scale, and the point of the frame it centres on. */
type Shot = { a: number; b: number; s: number; x: number; y: number; focus?: number; name: string };
const D: [number, number] = [270, 1130], M: [number, number] = [830, 1180];
const SHOTS: Shot[] = [
  { name: "wide", a: 0, b: 5.6, s: 1, x: 540, y: 960 },
  { name: "two", a: 5.6, b: 8.0, s: 1.22, x: 540, y: 1230 },
  { name: "david", a: 8.0, b: 10.4, s: 1.7, x: D[0], y: D[1] },
  { name: "maria", a: 10.4, b: 12.95, s: 1.7, x: M[0], y: M[1] },
  { name: "two", a: 12.95, b: 13.75, s: 1.3, x: 540, y: 1220 },
  { name: "david", a: 13.75, b: 14.5, s: 2.0, x: D[0], y: D[1] - 20 },
  { name: "david-arms", a: 14.5, b: 17.75, s: 1.24, x: 300, y: 1250 },
  { name: "two", a: 17.75, b: 19.0, s: 1.22, x: 540, y: 1230 },
  { name: "maria", a: 19.0, b: 20.0, s: 1.5, x: M[0] - 40, y: M[1] + 60 },
  { name: "phone", a: 20.0, b: 23.25, s: 1, x: 540, y: 960 },
  { name: "david", a: 23.25, b: 24.2, s: 1.7, x: D[0], y: D[1] },
  { name: "stop", a: 24.2, b: 25.95, s: 1.5, x: 620, y: 800, focus: 6.5 },
  { name: "two", a: 25.95, b: 29.9, s: 1.26, x: 540, y: 1225 },
  { name: "maria", a: 29.9, b: 31.8, s: 1.7, x: M[0], y: M[1] },
  { name: "david", a: 31.8, b: 34.2, s: 1.6, x: D[0], y: D[1] + 40 },
  { name: "maria", a: 34.2, b: 36.3, s: 1.7, x: M[0], y: M[1] },
  { name: "bus", a: 36.3, b: 38.75, s: 1.12, x: 540, y: 860, focus: 5.6 },
  { name: "two", a: 38.75, b: 40.3, s: 1.2, x: 540, y: 1200 },
  { name: "david", a: 40.3, b: 41.9, s: 1.6, x: D[0], y: D[1] + 50 },
  { name: "maria", a: 41.9, b: END_AT, s: 1.75, x: M[0], y: M[1] - 70 },
];
const shotAt = (f: number) => SHOTS.find((s) => between(f, s.a, s.b)) ?? SHOTS[SHOTS.length - 1];

const Sub = ({ f }: { f: number }) => {
  const i = LINES.findIndex((l, k) => f >= sec(AT[k]) - 1 && f < sec(AT[k]) + l.env.length + 8);
  if (i < 0) return null;
  const l = LINES[i], a = sec(AT[i]) - 1, b = sec(AT[i]) + l.env.length + 8;
  const o = seg(f, a, a + T.quick) * (1 - seg(f, b - T.quick, b));
  const dv = l.who === "david";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300 + 10 * (1 - seg(f, a, a + T.quick)), display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ position: "relative", transform: `translateX(${dv ? -70 : 70}px)`, background: dv ? C.paper : C.ink, color: dv ? C.ink : C.paper, borderRadius: 30, padding: "18px 34px 20px", fontFamily: FONT.display, fontWeight: 700, fontSize: 54, letterSpacing: -0.6, lineHeight: 1.15, maxWidth: 760, textAlign: "center", boxShadow: "0 10px 30px rgba(10,20,40,.22)" }}>{l.text}</div>
    </div>
  );
};

const Scene = ({ f }: { f: number }) => {
  const sh = shotAt(f), local = f - sec(sh.a);
  const far = sh.focus !== undefined;
  const cam = { x: -20 + local * 0.22, y: 20 - local * 0.08, zoom: 1 + local * 0.00045, focus: sh.focus ?? 2.2, soft: far ? 3.2 : sh.s > 1.4 ? 5.2 : 4 };
  // David: on his feet until the wind goes out of him
  const sit = ease(f, 32.5, 33.3, 0, 1);
  const pace = between(f, 0, 5.4) ? Math.sin(f / 16) * 26 : 0;
  const dy = 1500 + 90 * sit + (between(f, 8, 19) ? Math.abs(Math.sin(f / 5)) * -5 : 0);
  const ear = 1 - ease(f, 5.0, 5.5, 0, 1);
  const armsOut = life(f, sec(14.6), sec(17.9), 6, 10);
  const jab = between(f, 8.1, 10.2) ? 0.35 + 0.12 * Math.sin(f / 2.2) : 0;
  const glassUp = ease(f, 39.6, 40.3, 0, 0.55) + ease(f, 41.7, 42.3, 0, 0.45);
  const twitch = between(f, 13.3, 14.5) ? (Math.sin(f * 1.9) > 0.1 ? 1 : 0) : 0;
  const lookStop = life(f, sec(24.0), sec(26.0), 6, 8) + life(f, sec(31.6), sec(32.8), 8, 8) + life(f, sec(36.5), sec(38.9), 8, 8);
  const dPose: Pose = {
    emo: f > sec(41.7) ? E(0.1, 0, 0.55, 0.9, 0) : between(f, 13.3, 14.5) ? E(-0.2 + twitch * 0.5, -0.6, 0.3, -0.5, 0) : emoOf("david", f), open: openOf("david", f), blink: Math.max(blinkAt(f, 0), twitch),
    gaze: [lookStop > 0.3 ? 0.9 : 0.75, lookStop > 0.3 ? -0.3 : 0.1], turn: 0.45 + 0.25 * lookStop, tilt: -2 + 4 * armsOut + twitch * 3.5, breathe: Math.sin(f / (sit ? 24 : 9)),
    arm: Math.max(jab, armsOut * 0.92), armL: armsOut,
    reach: ear > 0.02 ? [112, -456, ear] : glassUp > 0.02 ? [56, -330 - 70 * Math.max(0, glassUp - 0.55) / 0.45, Math.min(1, glassUp * 1.6)] : undefined,
    hold: ear > 0.02 || between(f, 5, 12.9) ? "phone" : f >= sec(39.6) ? "glass" : undefined,
  };
  // Maria: seated, unhurried, until the bus comes
  const up = ease(f, 38.3, 38.9, 0, 1);
  const sip = life(f, sec(12.7), sec(14.5), 9, 9) + life(f, sec(35.9), sec(36.9), 8, 8) + (between(f, 0, 2.2) ? 0 : 0);
  const stir = between(f, 0, 5.6) ? 0.12 + 0.03 * Math.sin(f / 4) : 0;
  const phone = life(f, sec(19.1), sec(25.6), 9, 12);
  const theLook = seg(f, sec(41.9), sec(42.4));
  const mPose: Pose = {
    emo: theLook > 0 ? mixEmo(emoOf("maria", f), E(-0.2, -0.3, 0.6, -0.15, 0), theLook) : emoOf("maria", f), open: openOf("maria", f), blink: blinkAt(f, 40),
    gaze: [theLook > 0.2 || between(f, 14.6, 19) || between(f, 29.9, 32) ? -0.9 : sip > 0.4 ? 0.2 : -0.3, sip > 0.4 ? 0.5 : 0], turn: theLook > 0.2 || between(f, 17.7, 19) ? -0.55 : -0.2, tilt: 3 + 5 * theLook - 4 * sip,
    breathe: Math.sin(f / 28 + 1), arm: Math.max(stir, phone * 0.74), show: phone > 0.6 ? 1 : 0, sip: Math.min(1, sip),
  };
  const busX = ease(f, 36.2, 38.5, -1500, -60);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${sh.s})`, transformOrigin: `${sh.x}px ${sh.y}px` }}>
      <Camera cam={cam}>
        <Layer d={20}><Sky /></Layer>
        <Layer d={10}><FarStreet /></Layer>
        <Layer d={6.5}><Neighbours /><Bambina /><StopPylon x={640} />
          <path d="M610 1002 l-330 52 h70 l330 -52 Z" fill="#000" opacity={0.2} />
          <path d="M250 500 h640 v500 h-640 Z" fill="url(#sun-wash)" opacity={0.5} /><defs><linearGradient id="sun-wash" x1="1" y1="0" x2="0" y2="0.6"><stop offset="0" stopColor="#FFE9B8" /><stop offset="0.55" stopColor="#FFE9B8" stopOpacity="0" /><stop offset="1" stopColor="#3B4A66" stopOpacity="0.28" /></linearGradient></defs>
        </Layer>
        <Layer d={5.2}><Road />{f > sec(36) ? <Bus x={busX} y={806} s={1} kind="local" num="102" roll={busX * 1.1} /> : null}</Layer>
        <Layer d={3.6}><NearSide /></Layer>
        <Layer d={2.2}>
          <Sofa y={1540} /><Posts />
          <Planter x={130} y={1486} s={1.05} pink /><Planter x={960} y={1486} s={0.95} />
          <David x={262 + pace} y={dy} s={0.92} p={dPose} />
          <Maria x={836} y={1600 - 96 * up} s={0.92} p={mPose} />
          <rect x={300} y={1760} width={480} height={30} rx={8} fill="#9A9FA6" stroke={C.ink} strokeWidth={6} /><rect x={330} y={1790} width={30} height={200} fill="#2B2E34" /><rect x={720} y={1790} width={30} height={200} fill="#2B2E34" />
          {f < sec(39.6) ? <Frappe x={450} y={1762} s={0.62} level={0.45} /> : null}
          {sip < 0.05 ? <Frappe x={640} y={1762} s={0.62} level={f > sec(14) ? 0.6 : 0.85} /> : null}
          <path d="M1100 1440 L300 1920 H1100 Z" fill="#FFDD98" opacity={0.26} />
          <path d="M64 1540 L-200 1920 H40 L110 1540 Z" fill="#000" opacity={0.2} />
        </Layer>
        <Layer d={1.5}><Pergola f={f} /></Layer>
        <Layer d={1}><Planter x={-30} y={2010} s={2.1} pink /><Planter x={1110} y={2030} s={2.2} /></Layer>
      </Camera>
    </div>
  );
};

/** The phone reveal: the real card for that minute and place, big enough to read at a glance. */
const PhoneShot = ({ f }: { f: number }) => {
  const a = sec(20.0), b = sec(23.25);
  if (f < a - 2 || f >= b) return null;
  const k = f - a, inn = seg(f, a, a + 9);
  const W = 740, cardW = 700, cardH = cardW * (1107 / 1026);
  const ring = seg(f, a + 20, a + 30);
  return (
    <AbsoluteFill style={{ background: "rgba(251,250,247,0.94)", opacity: seg(f, a - 2, a + 4) }}>
      <div style={{ position: "absolute", left: (1080 - W) / 2, top: 606 + 40 * (1 - inn), width: W, borderRadius: 60, background: C.paper, boxShadow: "0 0 0 14px #101114, 0 50px 110px rgba(0,0,0,.3)", overflow: "hidden", transform: `scale(${0.96 + 0.04 * inn + k * 0.0003})`, transformOrigin: "50% 40%" }}>
        <div style={{ height: 120, display: "flex", alignItems: "center", gap: 16, padding: "0 40px", borderBottom: `2px solid ${C.line}`, fontFamily: FONT.display, fontWeight: 800, fontSize: 36, letterSpacing: -1, color: C.ink }}>
          <svg width={50} height={50} viewBox="56 60 400 400"><path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill={C.sun} /><path d="M84 404 C 150 340, 200 470, 256 404 S 362 340, 428 404" fill="none" stroke={C.olive} strokeWidth={30} strokeLinecap="round" /></svg>
          We Love Cyprus
        </div>
        <div style={{ padding: "22px 20px 26px" }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 46, letterSpacing: -1.4, color: C.ink, padding: "0 20px 16px" }}>Buses near you</div>
          <div style={{ position: "relative", width: cardW, height: cardH }}>
            <Img src={staticFile("capture/siga/stop-card.png")} style={{ width: cardW, height: cardH, display: "block" }} />
            <div style={{ position: "absolute", left: "3%", top: "71.6%", width: "94%", height: "11.6%", borderRadius: 22, border: "6px solid #FFB02E", boxShadow: "0 0 34px rgba(255,176,46,.75)", opacity: ring, transform: `scale(${1 + 0.02 * Math.sin(k / 5)})` }} />
            <div style={{ position: "absolute", left: "19%", top: "42%", width: "40%", height: "7.4%", borderRadius: 14, border: "5px solid #FFB02E", opacity: seg(f, a + 46, a + 56) }} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1668, textAlign: "center", fontFamily: FONT.body, fontWeight: 600, fontSize: 28, color: C.muted, opacity: seg(f, a + 30, a + 40) }}>The real screen, Sunday 09:35. The 102 runs via Pernera and Protaras.</div>
    </AbsoluteFill>
  );
};

const EndCard = ({ f }: { f: number }) => {
  const a = sec(END_AT);
  if (f < a - 4) return null;
  const rise = (at: number): React.CSSProperties => ({ opacity: seg(f, a + at, a + at + 12), transform: `translateY(${16 * (1 - seg(f, a + at, a + at + 12))}px)` });
  return (
    <AbsoluteFill style={{ background: C.paper, opacity: seg(f, a - 3, a + 5), fontFamily: FONT.display, color: C.ink, textAlign: "center" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500 }}>
        <svg width={250} height={250} viewBox="56 60 400 400" style={{ display: "block", margin: "0 auto 44px" }}>
          <g transform={`translate(256 208) scale(${0.7 + 0.3 * seg(f, a + 2, a + 14)}) translate(-256 -208)`} opacity={seg(f, a + 2, a + 10)}><path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill={C.sun} /></g>
          <path d="M84 404 C 150 340, 200 470, 256 404 S 362 340, 428 404" fill="none" stroke={C.olive} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - seg(f, a + 8, a + 26)} />
        </svg>
        <div style={{ fontWeight: 800, fontSize: 92, letterSpacing: -3.4, lineHeight: 1.06, ...rise(14) }}>Less stress.</div>
        <div style={{ fontWeight: 800, fontSize: 92, letterSpacing: -3.4, lineHeight: 1.06, color: C.sun, ...rise(34) }}>More siga siga.</div>
        <div style={{ fontFamily: FONT.body, fontWeight: 600, fontSize: 42, color: C.muted, marginTop: 40, ...rise(62) }}>Know Cyprus like an expert.</div>
        <div style={{ fontWeight: 700, fontSize: 54, letterSpacing: -1, marginTop: 26, ...rise(76) }}>www.welovecy.com</div>
      </div>
    </AbsoluteFill>
  );
};

export const SigaSiga: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#A9D2F2" }}>
      {f < sec(END_AT) + 6 ? <Scene f={f} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 85% 10%, rgba(255,226,160,.6), rgba(255,236,190,0) 58%), linear-gradient(200deg, rgba(255,240,200,.10), rgba(40,60,110,.16)), radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 60%, rgba(20,24,30,.32) 100%)", pointerEvents: "none" }} />
      <PhoneShot f={f} />
      {/* the series ident */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 292, display: "flex", justifyContent: "center", opacity: life(f, 4, 72, 10, 8), transform: `translateY(${-10 * (1 - seg(f, 4, 14))}px)` }}>
        <div style={{ background: C.paper, borderRadius: 40, padding: "26px 44px 30px", textAlign: "center", fontFamily: FONT.display, color: C.ink, boxShadow: "0 14px 40px rgba(10,20,40,.2)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontWeight: 700, fontSize: 26, letterSpacing: 3.4 }}>
            <svg width={30} height={30} viewBox="130 94 252 228"><path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill={C.sun} /></svg>
            WE LOVE CYPRUS ORIGINAL SHORTS
          </div>
          <div style={{ fontWeight: 800, fontSize: 70, letterSpacing: -2, wordSpacing: 8, marginTop: 8, lineHeight: 1.05 }}><span style={{ color: C.muted, fontWeight: 700, marginRight: 20 }}>EP. 2 –</span>Siga Siga</div>
        </div>
      </div>
      {f > 76 ? <Sub f={f} /> : null}
      <EndCard f={f} />
      <Sequence from={0} durationInFrames={sec(END_AT) + 20}><Audio src={staticFile("audio/ny/mix/town.wav")} loop volume={(fr) => 0.34 * Math.min(1, fr / 20) * Math.min(1, Math.max(0, (sec(END_AT) + 20 - fr) / 24))} /></Sequence>
      <Sequence from={0} durationInFrames={sec(END_AT) + 10}><Audio src={staticFile("audio/ny/mix/terrace.wav")} loop volume={(fr) => 0.22 * Math.min(1, fr / 20) * Math.min(1, Math.max(0, (sec(END_AT) + 10 - fr) / 20))} /></Sequence>
      <Sequence from={sec(35.9)} durationInFrames={sec(6)}><Audio src={staticFile("audio/ny/mix/bus.wav")} volume={(fr) => 0.5 * Math.min(1, fr / 10) * Math.min(1, Math.max(0, (sec(5.4) - fr) / 30))} /></Sequence>
      <Sequence from={sec(19.95)}><Audio src={staticFile("audio/ny/mix/tap1.wav")} volume={0.5} /></Sequence>
      {LINES.map((l, i) => <Sequence key={i} from={sec(AT[i])} durationInFrames={l.env.length + 6}><Audio src={staticFile(l.file)} /></Sequence>)}
    </AbsoluteFill>
  );
};
