import { Easing, interpolate } from "remotion";

/** Brand colours, read from welovecy.com's globals.css (light and dark). */
export const C = {
  paper: "#FBFAF7", sand: "#F2F0EB", card: "#FFFFFF", ink: "#1D1D1F", muted: "#5D5D62", line: "#E3E0D8",
  sun: "#E8850C", sunNight: "#F29A2E", olive: "#4E5B31", sea: "#1F6FA8", accent: "#0A64A6", accentSoft: "#E3EEF7",
  pharm: "#178A7A", pharmNight: "#5CD1BF", night: "#121315", nightCard: "#1F2124", nightInk: "#F2F1EE", nightMuted: "#A9A9AE",
};
export const FONT = { display: "'Inter Tight', 'Helvetica Neue', Arial, sans-serif", body: "Inter, 'Helvetica Neue', Arial, sans-serif" };

/** The site's motion tokens (globals.css, from transitions.dev) in frames at 30 fps. */
export const FPS = 30;
export const T = { quick: 5, fast: 8, medium: 11, slow: 12 };
export const smooth = Easing.bezier(0.22, 1, 0.36, 1);

/** 0 to 1 between frames a and b with the site's ease. */
export const seg = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: smooth });
/** In over `inn` frames from a, out over `out` frames ending at b. */
export const life = (f: number, a: number, b: number, inn = T.slow, out = T.slow) => seg(f, a, a + inn) * (1 - seg(f, b - out, b));
export const s = (sec: number) => Math.round(sec * FPS);

export const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
