import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";

/**
 * A camera for flat drawings. Every layer sits at a distance from the lens (1 = right in front, 20 = the sky).
 * When the camera slides or pushes in, near layers move more than far ones, and layers away from the focus
 * distance go soft. That is all "depth" is here, and it is most of what makes a drawn scene feel like a place.
 */
export type Cam = { x: number; y: number; /** 1 = no zoom */ zoom: number; /** the distance that is sharp */ focus: number; /** how soft things off the focus get */ soft?: number };
const Ctx = createContext<Cam>({ x: 0, y: 0, zoom: 1, focus: 2 });
export const Camera: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => <Ctx.Provider value={cam}><AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill></Ctx.Provider>;

export const Layer: React.FC<{ d: number; children: React.ReactNode; w?: number; h?: number; sharp?: boolean }> = ({ d, children, w = 1080, h = 1920, sharp }) => {
  const c = useContext(Ctx);
  const k = 1 / d; // how much this layer answers the camera
  const z = 1 + (c.zoom - 1) * Math.min(1.6, k * 2);
  const blur = sharp ? 0 : Math.min(14, Math.abs(Math.log2(d / c.focus)) * (c.soft ?? 4.5));
  return (
    <AbsoluteFill style={{ transform: `translate(${-c.x * k * 2}px, ${-c.y * k * 2}px) scale(${z})`, transformOrigin: "50% 46%", filter: blur > 0.4 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>{children}</svg>
    </AbsoluteFill>
  );
};
