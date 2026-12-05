import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, smooth } from "../kit/brand";

/** "Add it to your phone": Dami's own screen recordings (iPhone, 5 Dec; Android, late Nov), cut to the taps that matter. No sound. */
type Box = { x: number; y: number; w: number; h: number; from: number; to?: number };
type Step = { clip: string; len: number; os: "iPhone · Safari" | "Android · Chrome"; n: string; text: React.ReactNode; focus: number; scale?: number; boxes?: Box[]; h?: number; w?: number };
const b = (s: string) => <b style={{ fontWeight: 800 }}>{s}</b>;
const STEPS: Step[] = [
  { clip: "i1", len: 146, os: "iPhone · Safari", n: "1", text: <>Tap {b("•••")} at the bottom, then {b("Share")}</>, focus: 0.8, scale: 1.2, boxes: [{ x: 0.79, y: 0.912, w: 0.15, h: 0.048, from: 20, to: 70 }, { x: 0.36, y: 0.655, w: 0.32, h: 0.05, from: 80 }] },
  { clip: "i2", len: 113, os: "iPhone · Safari", n: "2", text: <>Tap {b("View More")}, then {b("Add to Home Screen")}</>, focus: 0.5, scale: 1.1, boxes: [{ x: 0.03, y: 0.576, w: 0.6, h: 0.05, from: 22 }] },
  { clip: "i3", len: 104, os: "iPhone · Safari", n: "3", text: <>Keep {b("Open as Web App")} on, then tap {b("Add")}</>, focus: 0.22, scale: 1.1, boxes: [{ x: 0.02, y: 0.335, w: 0.96, h: 0.055, from: 16, to: 56 }, { x: 0.8, y: 0.1, w: 0.18, h: 0.05, from: 58 }] },
  { clip: "i4", len: 80, os: "iPhone · Safari", n: "✓", text: <>It&apos;s on your home screen</>, focus: 0.5, w: 640, h: 640 },
  { clip: "i5", len: 86, os: "iPhone · Safari", n: "✓", text: <>Opens full screen, like an app</>, focus: 0.42, scale: 0.92 },
  { clip: "a1", len: 96, os: "Android · Chrome", n: "1", text: <>Tap {b("⋮")} at the top right</>, focus: 0.2, scale: 1.2, h: 1310, boxes: [{ x: 0.89, y: 0.048, w: 0.1, h: 0.044, from: 4, to: 40 }] },
  { clip: "a2", len: 156, os: "Android · Chrome", n: "2", text: <>Scroll down to {b("Install and create shortcut")}</>, focus: 0.6, scale: 1.2, h: 1310, boxes: [{ x: 0.3, y: 0.644, w: 0.69, h: 0.046, from: 92 }] },
];
const INTRO = 80, LAST = 80, END = 100;
export const HOWTO_DUR = INTRO + STEPS.reduce((a, s) => a + s.len, 0) + LAST + END;

const Mark = ({ s = 1 }: { s?: number }) => (<svg width={120 * s} height={120 * s} viewBox="56 60 400 400"><path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill="#E8850C" /><path d="M84 404 C 150 340, 200 470, 256 404 S 362 340, 428 404" fill="none" stroke="#5E7A3A" strokeWidth={30} strokeLinecap="round" /></svg>);
const fade = (f: number, a: number, len = 10) => interpolate(f, [a, a + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });

const Band = ({ os, n, text, f }: { os: string; n: string; text: React.ReactNode; f: number }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 600, background: `linear-gradient(${C.paper} 88%, rgba(251,250,247,0))`, zIndex: 5 }}>
    <div style={{ position: "absolute", left: 72, top: 286, display: "flex", alignItems: "center", gap: 14, font: `700 30px ${FONT.body}`, color: C.muted, letterSpacing: 0.4 }}><Mark s={0.4} />{os}</div>
    <div style={{ position: "absolute", left: 72, top: 356, width: 940, display: "flex", gap: 26, alignItems: "flex-start", opacity: fade(f, 2), transform: `translateY(${(1 - fade(f, 2)) * 14}px)` }}>
      <div style={{ flex: "none", width: 84, height: 84, borderRadius: 42, background: n === "✓" ? "#2F9E5B" : C.ink, color: "#fff", font: `800 44px ${FONT.display}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      <div style={{ font: `600 56px/1.14 ${FONT.display}`, letterSpacing: -1.6, color: C.ink, paddingTop: 8 }}>{text}</div>
    </div>
  </div>
);

const Phone = ({ st, f }: { st: Step; f: number }) => {
  const W = st.w ?? 604, H = st.h ?? 1314, base = st.w ? 1 : 1.08, sc = base * (st.scale ?? 1);
  const k = interpolate(f, [0, 40], [0.94, 1], { extrapolateRight: "clamp", easing: smooth });
  const s = sc * k;
  const top = st.w ? 760 : Math.min(640, 1120 - st.focus * H * s);
  return (
    <div style={{ position: "absolute", left: (1080 - W * s) / 2, top, width: W * s, height: H * s, borderRadius: st.w ? 60 : 64 * s, overflow: "hidden", boxShadow: `0 0 0 ${st.w ? 0 : 12 * s}px #101114, 0 40px 90px rgba(0,0,0,.28)`, background: "#000" }}>
      <OffthreadVideo src={staticFile(`howto/${st.clip}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {(st.boxes ?? []).map((bx, i) => {
        const o = fade(f, bx.from, 8) * (bx.to ? 1 - fade(f, bx.to, 8) : 1);
        const pulse = 1 + 0.03 * Math.sin((f - bx.from) / 5);
        return <div key={i} style={{ position: "absolute", left: `${bx.x * 100}%`, top: `${bx.y * 100}%`, width: `${bx.w * 100}%`, height: `${bx.h * 100}%`, borderRadius: 18 * s, border: `${5 * s}px solid #FFB02E`, boxShadow: "0 0 0 2000px rgba(0,0,0,.34), 0 0 30px rgba(255,176,46,.8)", opacity: o, transform: `scale(${pulse})` }} />;
      })}
    </div>
  );
};

export const HowToAdd: React.FC = () => {
  const f = useCurrentFrame();
  let at = INTRO;
  const seqs = STEPS.map((st) => { const from = at; at += st.len; return { st, from }; });
  const lastFrom = at, endFrom = at + LAST;
  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: FONT.body }}>
      <Sequence durationInFrames={INTRO}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <div style={{ opacity: fade(f, 0, 14), transform: `translateY(${(1 - fade(f, 0, 14)) * 20}px)` }}>
            <Mark s={1.5} />
            <div style={{ font: `800 104px/1 ${FONT.display}`, letterSpacing: -4.5, color: C.ink, marginTop: 30 }}>Add it to<br />your phone.</div>
            <div style={{ font: `500 40px/1.25 ${FONT.display}`, letterSpacing: -0.8, color: C.muted, marginTop: 34 }}>Opens like an app.<br />No app store, no download.</div>
          </div>
        </AbsoluteFill>
      </Sequence>
      {seqs.map(({ st, from }) => (
        <Sequence key={st.clip} from={from} durationInFrames={st.len}>
          <Phone st={st} f={f - from} /><Band os={st.os} n={st.n} text={st.text} f={f - from} />
        </Sequence>
      ))}
      <Sequence from={lastFrom} durationInFrames={LAST}>
        <Band os="Android · Chrome" n="3" text={<>Tap {b("Install")}. It&apos;s on your home screen</>} f={f - lastFrom} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: 120 }}>
          <div style={{ width: 260, height: 260, borderRadius: 60, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,.18)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${interpolate(f - lastFrom, [4, 22], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth })})` }}><Mark s={1.7} /></div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={endFrom} durationInFrames={END}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <div style={{ opacity: fade(f - endFrom, 0, 14) }}>
            <Mark s={1.3} />
            <div style={{ font: `800 96px/1 ${FONT.display}`, letterSpacing: -4, color: C.ink, marginTop: 26 }}>welovecy.com</div>
            <div style={{ font: `500 40px ${FONT.display}`, color: C.muted, marginTop: 22, letterSpacing: -0.8 }}>Cyprus, in your pocket. Free.</div>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
