import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { C, FONT, seg, T } from "./brand";

const rise = (f: number, at: number, d = 12) => ({ opacity: seg(f, at, at + d), transform: `translateY(${14 * (1 - seg(f, at, at + d))}px)` });

/**
 * The signature ending for every We Love Cyprus Original Short. Two screens, timed to Pearl's two lines:
 * the brand line with the heart, then "keep it on your phone" with the icon landing on a home screen.
 * `a` and `b` are the frames where each screen starts; `cue` holds the frames (after a, after b) where each phrase is spoken.
 */
export const Signature = ({ f, a, b, credit, cue = { l1: 18, l2: 74, url: 116, k1: 12, k2: 57, note: 94 } }: { f: number; a: number; b: number; credit?: string; cue?: { l1: number; l2: number; url: number; k1: number; k2: number; note: number } }) => {
  if (f < a - 8) return null;
  const o = seg(f, a - 6, a + 6);
  const two = seg(f, b - 4, b + 8);
  const land = interpolate(f, [b + cue.k1 + 2, b + cue.k1 + 14, b + cue.k1 + 18, b + cue.k1 + 22], [-560, 10, -6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const big: React.CSSProperties = { fontWeight: 800, fontSize: 86, letterSpacing: -3.2, lineHeight: 1.08 };
  return (
    <AbsoluteFill style={{ background: C.paper, opacity: o, fontFamily: FONT.display, color: C.ink }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", opacity: 1 - two, transform: `translateY(${-24 * two}px)` }}>
        <svg width={280} height={280} viewBox="56 60 400 400" style={{ display: "block", margin: "0 auto 48px" }}>
          <g transform={`translate(256 208) scale(${0.7 + 0.3 * seg(f, a + 2, a + 2 + T.slow)}) translate(-256 -208)`} opacity={seg(f, a + 2, a + 10)}><path d="M256 316 C 200 278, 136 236, 136 172 C 136 130, 168 100, 206 100 C 230 100, 248 114, 256 134 C 264 114, 282 100, 306 100 C 344 100, 376 130, 376 172 C 376 236, 312 278, 256 316 Z" fill={C.sun} /></g>
          <path d="M84 404 C 150 340, 200 470, 256 404 S 362 340, 428 404" fill="none" stroke={C.olive} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - seg(f, a + 8, a + 26)} />
        </svg>
        <div style={{ ...big, ...rise(f, a + cue.l1) }}>A little less planning.</div>
        <div style={{ ...big, color: C.sun, ...rise(f, a + cue.l2) }}>A little more Cyprus.</div>
        <div style={{ fontWeight: 700, fontSize: 54, letterSpacing: -1, marginTop: 48, ...rise(f, a + cue.url) }}>welovecy.com</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 310, textAlign: "center", opacity: two }}>
        <div style={{ ...big, fontSize: 82, ...rise(f, b + cue.k1) }}>Keep it on your phone.</div>
        <div style={{ ...big, fontSize: 82, color: C.sun, ...rise(f, b + cue.k2) }}>It's free.</div>
        <div style={{ margin: "60px auto 0", width: 620, height: 600, borderRadius: 72, background: "linear-gradient(160deg,#8FC6EA,#F7C98F)", position: "relative", boxShadow: "0 30px 60px rgba(10,20,40,.18)", border: `10px solid ${C.ink}`, overflow: "hidden" }}>
          {Array.from({ length: 12 }, (_, i) => (i === 5 ? null : <div key={i} style={{ position: "absolute", left: 50 + (i % 4) * 136, top: 60 + Math.floor(i / 4) * 170, width: 104, height: 104, borderRadius: 26, background: "rgba(255,255,255,.55)" }} />))}
          <Img src={staticFile("capture/ny/icon.png")} style={{ position: "absolute", left: 186, top: 230 + land, width: 104, height: 104, borderRadius: 26, boxShadow: "0 10px 24px rgba(10,20,40,.3)" }} />
          <div style={{ position: "absolute", left: 136, width: 204, top: 342, textAlign: "center", fontFamily: FONT.body, fontWeight: 600, fontSize: 22, color: "#FFFFFF", opacity: seg(f, b + cue.k1 + 18, b + cue.k1 + 26), textShadow: "0 1px 4px rgba(0,0,0,.4)" }}>We Love Cyprus</div>
        </div>
        <div style={{ marginTop: 44, fontFamily: FONT.body, fontWeight: 600, fontSize: 40, ...rise(f, b + cue.note) }}>No download. Add to Home Screen.</div>
        <div style={{ marginTop: 12, fontWeight: 700, fontSize: 48, letterSpacing: -1, ...rise(f, b + cue.note + 8) }}>welovecy.com</div>
      </div>
      {credit ? <div style={{ position: "absolute", left: 60, right: 60, bottom: 70, textAlign: "center", fontFamily: FONT.body, fontSize: 22, lineHeight: 1.45, color: C.muted, opacity: seg(f, a + 30, a + 40) }}>{credit.split(" · ").map((c, i) => <div key={i}>{c}</div>)}</div> : null}
    </AbsoluteFill>
  );
};
