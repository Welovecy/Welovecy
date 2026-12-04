import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT } from "./brand";

/**
 * A phone drawn to look like the real thing, showing a real capture of the site (390 CSS px wide, 3x).
 * `scroll` is in CSS px of the page. The status bar clock is the story clock.
 */
export const Phone = ({ x, y, w = 700, h = 1010, src, head, scroll, clock, opacity = 1, scale = 1, children }: { x: number; y: number; w?: number; h?: number; src: string; head?: string; scroll: number; clock: string; opacity?: number; scale?: number; children?: (k: number, top: number) => React.ReactNode }) => {
  const bez = 16, sw = w - bez * 2, k = sw / 390, status = 54 * (k / 1.72);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity, transform: `scale(${scale})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 40px 60px rgba(10,20,40,.38)) drop-shadow(0 6px 10px rgba(10,20,40,.25))" }}>
      {/* body: brushed frame, glass edge */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 86, background: "linear-gradient(135deg,#3a3d44 0%,#16181c 38%,#0c0d10 62%,#2b2e34 100%)" }} />
      <div style={{ position: "absolute", inset: 4, borderRadius: 82, background: "#050506" }} />
      {/* side buttons */}
      <div style={{ position: "absolute", left: -5, top: 190, width: 6, height: 54, borderRadius: 3, background: "#22252a" }} />
      <div style={{ position: "absolute", left: -5, top: 270, width: 6, height: 96, borderRadius: 3, background: "#22252a" }} />
      <div style={{ position: "absolute", right: -5, top: 300, width: 6, height: 150, borderRadius: 3, background: "#22252a" }} />
      {/* screen */}
      <div style={{ position: "absolute", left: bez, top: bez, width: sw, height: h - bez * 2, borderRadius: 72, overflow: "hidden", background: C.paper }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: status - scroll * k, width: sw }} />
        {children ? children(k, status - scroll * k) : null}
        {head ? <Img src={staticFile(head)} style={{ position: "absolute", left: 0, top: status, width: sw, boxShadow: "0 1px 0 rgba(0,0,0,.06)" }} /> : null}
        {/* status bar */}
        <div style={{ position: "absolute", left: 0, top: 0, width: sw, height: status, background: C.paper, display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: `0 ${44 * (k / 1.72)}px 8px`, boxSizing: "border-box", fontFamily: FONT.body, fontWeight: 600, fontSize: 26 * (k / 1.72), color: C.ink }}>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{clock}</span>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <svg width={30} height={20} viewBox="0 0 30 20"><rect x={0} y={13} width={5} height={7} rx={1.5} fill={C.ink} /><rect x={8} y={9} width={5} height={11} rx={1.5} fill={C.ink} /><rect x={16} y={5} width={5} height={15} rx={1.5} fill={C.ink} /><rect x={24} y={0} width={5} height={20} rx={1.5} fill={C.ink} /></svg>
            <svg width={44} height={20} viewBox="0 0 44 20"><rect x={1} y={1} width={37} height={18} rx={6} fill="none" stroke={C.ink} strokeWidth={1.6} opacity={0.5} /><rect x={3.5} y={3.5} width={27} height={13} rx={3.5} fill={C.ink} /><rect x={40} y={7} width={3} height={6} rx={1.5} fill={C.ink} opacity={0.5} /></svg>
          </span>
        </div>
        {/* dynamic island and home indicator */}
        <div style={{ position: "absolute", left: sw / 2 - 62, top: 12, width: 124, height: 34, borderRadius: 17, background: "#050506" }} />
        <div style={{ position: "absolute", left: sw / 2 - 80, bottom: 9, width: 160, height: 6, borderRadius: 3, background: C.ink, opacity: 0.85 }} />
        {/* glass reflection */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0) 100%)", pointerEvents: "none" }} />
      </div>
    </div>
  );
};
