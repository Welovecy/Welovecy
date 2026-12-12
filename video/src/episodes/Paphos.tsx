import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, FONT, seg } from "../kit/brand";
import { Fonts } from "../kit/Fonts";
import { EndCard } from "../kit/EndCard";
import data from "../data/paphos.json";
import beachList from "../data/paphos-beaches.json";
import words from "../data/paphos-words.json";

/**
 * d02 "Just landed in Paphos". Cut to the narration (public/audio/d02/vo.mp3, Pearl's Aphrodite voice): every
 * scene time is looked up from the word it lands on (src/data/paphos-words.json, forced alignment).
 * The map is one drawn image (scripts/base_map.py) laid flat and seen through a tilted camera; bus lines lie on it,
 * pins and photo cards stand up from it. Lines follow the official stops along real streets (scripts/build_route.py).
 */
const W = 1080, H = 1920, LEAD = 12;
const WORDS = words as [string, number, number][];
/** Seconds at which the nth (1-based) saying of a word starts. */
const say = (w: string, n = 1) => { let k = 0; for (const x of WORDS) if (x[0] === w && ++k === n) return x[1]; throw new Error("no word " + w + n); };
const at = (sec: number) => Math.round(LEAD + sec * 30);
const T = {
  near: say("paphos", 3), coral: say("coral"), family: say("travelling"), pre: say("pre"), driver: say("driver"), expect: say("expect"), sixty: say("sixty"),
  rank: say("haven't"), rank2: say("there's"), budget: say("on", 2), two: say("remember"), b612: say("six"), kato: say("kato"), b613: say("six", 2), old: say("old"),
  heading: say("heading"), take: say("take"), change: say("change"), b615: say("six", 4), allow: say("allow"), once: say("once"), find: say("find"),
  see: say("see"), every: say("everything"), all: say("all"), dot: say("we", 2), end: WORDS[WORDS.length - 1][2],
};
export const PAPHOS_DUR = at(T.end) + 60;

// the drawn plane (same numbers as scripts/base_map.py)
type LL = [number, number];
const BOX = [32.335, 34.685, 32.555, 34.895], S = 16000, KX = S * Math.cos((34.79 * Math.PI) / 180);
const PW = 2890, PH = 3360, PAD = 1000;
const uv = ([lat, lng]: LL): [number, number] => [(lng - BOX[0]) * KX, (BOX[3] - lat) * S];
const ROUTE = data.route as unknown as Record<string, LL[]>;
const STOPS = data.stops as unknown as Record<string, [string, LL][]>;
const KM = data.km as Record<string, number>;
const d = (pts: LL[]) => pts.map((ll, i) => { const [x, y] = uv(ll); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
const PATH = Object.fromEntries(Object.entries(ROUTE).map(([k, v]) => [k, d(v)]));
const alongRoute = (pts: LL[], t: number): [number, number] => {
  const s = pts.map(uv); const L = s.slice(1).map((p, i) => Math.hypot(p[0] - s[i][0], p[1] - s[i][1])); const tot = L.reduce((a, b) => a + b, 0);
  let g = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < L.length; i++) { if (g <= L[i]) { const r = L[i] ? g / L[i] : 0; return [s[i][0] + (s[i + 1][0] - s[i][0]) * r, s[i][1] + (s[i + 1][1] - s[i][1]) * r]; } g -= L[i]; }
  return s[s.length - 1];
};
const LINE = { "612": "#E8850C", "613": "#7A4FB5", "615": "#1273C4", taxi: "#1D1D1F" } as const;

// places
const AIRPORT: LL = [34.711481, 32.488988], STATION: LL = [34.770085, 32.410721], KATO: LL = [34.7545, 32.4165], OLD: LL = [34.778616, 32.422114], CORAL: LL = [34.854934, 32.369871];
const CASTLE: LL = [34.7536, 32.4069], MOSAICS: LL = [34.7577, 32.4052], TOMBS: LL = [34.775, 32.4068], CORALBEACH: LL = [34.85393, 32.36896];
const BEACHES = beachList as unknown as [string, LL][];

// camera: where it looks (lat, lng), zoom, tilt in degrees, and the screen height of that point
type Cam = { c: LL; z: number; tilt: number; cy: number };
const KEYS: [number, Cam][] = [
  [-0.4, { c: [34.709, 32.497], z: 1.15, tilt: 54, cy: 1330 }],
  [1.5, { c: [34.713, 32.49], z: 0.95, tilt: 50, cy: 1380 }],
  [3.1, { c: [34.713, 32.49], z: 0.93, tilt: 50, cy: 1380 }],
  [T.near - 0.1, { c: [34.75, 32.46], z: 0.6, tilt: 44, cy: 1330 }],
  [T.near + 1.6, { c: [34.772, 32.4445], z: 0.45, tilt: 40, cy: 1330 }],
  [T.rank - 0.3, { c: [34.778, 32.4405], z: 0.47, tilt: 42, cy: 1340 }],
  [T.rank + 1.6, { c: [34.7175, 32.489], z: 1.0, tilt: 46, cy: 1220 }],
  [T.budget + 0.2, { c: [34.7175, 32.489], z: 1.0, tilt: 46, cy: 1220 }],
  [T.b612 + 0.2, { c: [34.737, 32.468], z: 0.66, tilt: 44, cy: 1230 }],
  [T.kato + 0.9, { c: [34.756, 32.428], z: 0.86, tilt: 46, cy: 1260 }],
  [T.b613, { c: [34.756, 32.428], z: 0.86, tilt: 46, cy: 1260 }],
  [T.old + 0.3, { c: [34.768, 32.433], z: 0.86, tilt: 46, cy: 1260 }],
  [T.heading, { c: [34.768, 32.433], z: 0.86, tilt: 46, cy: 1260 }],
  [T.take + 0.4, { c: [34.768, 32.414], z: 1.0, tilt: 48, cy: 1280 }],
  [T.change + 0.2, { c: [34.772, 32.411], z: 1.0, tilt: 48, cy: 1280 }],
  [T.allow + 0.3, { c: [34.846, 32.376], z: 0.92, tilt: 48, cy: 1300 }],
  [T.once + 2, { c: [34.85, 32.374], z: 0.98, tilt: 48, cy: 1300 }],
];
const io = Easing.bezier(0.45, 0, 0.2, 1);
const camAt = (sec: number): Cam => {
  let i = 0; while (i < KEYS.length - 2 && sec > KEYS[i + 1][0]) i++;
  const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1];
  const t = io(Math.max(0, Math.min(1, (sec - t0) / (t1 - t0))));
  const m = (x: number, y: number) => x + (y - x) * t;
  return { c: [m(a.c[0], b.c[0]), m(a.c[1], b.c[1])], z: a.z * Math.pow(b.z / a.z, t), tilt: m(a.tilt, b.tilt), cy: m(a.cy, b.cy) };
};
const PERSP = 2600;
/** A point on the ground as the camera sees it: screen x, y and how big things there look. */
const see = (ll: LL, k: Cam): [number, number, number] => {
  const [u, v] = uv(ll), [cu, cv] = uv(k.c), a = (k.tilt * Math.PI) / 180;
  const x = k.z * (u - cu), y = k.z * (v - cv), s = PERSP / (PERSP - y * Math.sin(a));
  return [W / 2 + x * s, k.cy + y * Math.cos(a) * s, s];
};
const seeUV = (p: [number, number], k: Cam): [number, number, number] => {
  const [cu, cv] = uv(k.c), a = (k.tilt * Math.PI) / 180;
  const x = k.z * (p[0] - cu), y = k.z * (p[1] - cv), s = PERSP / (PERSP - y * Math.sin(a));
  return [W / 2 + x * s, k.cy + y * Math.cos(a) * s, s];
};

/** A place name on a card that stands up from the map on a thin stem, with its shadow on the ground. */
const Pin = ({ ll, k, o, name, sub, col = C.ink, h = 120, big = false }: { ll: LL; k: Cam; o: number; name: string; sub?: string; col?: string; h?: number; big?: boolean }) => {
  if (o <= 0) return null;
  const [x, y, s] = see(ll, k); const up = h * (0.4 + 0.6 * o);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, o * 1.4) }}>
      <div style={{ position: "absolute", left: -22 * s, top: -8 * s, width: 44 * s, height: 16 * s, borderRadius: "50%", background: "rgba(40,30,10,.28)", filter: "blur(3px)" }} />
      <div style={{ position: "absolute", left: -2.5, top: -up, width: 5, height: up, background: col, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: -11, top: -11, width: 22, height: 22, borderRadius: 11, background: "#fff", border: `6px solid ${col}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 0, top: -up, transform: `translate(-50%,-100%) scale(${0.9 + 0.1 * o})`, transformOrigin: "50% 100%", background: "#fff", borderRadius: 18, padding: big ? "14px 24px" : "10px 18px", boxShadow: "0 14px 30px rgba(30,25,10,.28), 0 2px 0 rgba(0,0,0,.06)", whiteSpace: "nowrap", textAlign: "center", borderBottom: `5px solid ${col}` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: big ? 46 : 36, letterSpacing: -1, color: C.ink, lineHeight: 1.05 }}>{name}</div>
        {sub ? <div style={{ fontFamily: FONT.body, fontWeight: 600, fontSize: 24, color: C.muted, marginTop: 4 }}>{sub}</div> : null}
      </div>
    </div>
  );
};
/** A photo that stands up from the map where the place is. */
const Photo = ({ ll, k, o, src, name, h = 150, dx = 0 }: { ll: LL; k: Cam; o: number; src: string; name: string; h?: number; dx?: number }) => {
  if (o <= 0) return null;
  const [x, y, s] = see(ll, k); const up = h * (0.5 + 0.5 * o);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, o * 1.5) }}>
      <div style={{ position: "absolute", left: -30 * s, top: -9 * s, width: 60 * s, height: 18 * s, borderRadius: "50%", background: "rgba(40,30,10,.3)", filter: "blur(4px)" }} />
      <div style={{ position: "absolute", left: -2, top: -up, width: 4, height: up, background: "#fff", boxShadow: "0 0 0 1px rgba(0,0,0,.12)" }} />
      <div style={{ position: "absolute", left: -8, top: -8, width: 16, height: 16, borderRadius: 8, background: "#fff", boxShadow: "0 0 0 3px rgba(0,0,0,.25)" }} />
      <div style={{ position: "absolute", left: dx, top: -up, transform: `translate(-50%,-100%) scale(${0.82 + 0.18 * o}) rotate(${(1 - o) * -4}deg)`, transformOrigin: "50% 100%", width: 380, background: "#fff", borderRadius: 24, padding: 8, boxSizing: "border-box", boxShadow: "0 24px 44px rgba(30,25,10,.34), 0 2px 0 rgba(0,0,0,.06)" }}>
        <Img src={staticFile(src)} style={{ width: 364, height: 242, objectFit: "cover", borderRadius: 16, display: "block" }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 30, letterSpacing: -0.6, color: C.ink, padding: "8px 8px 4px", textAlign: "center" }}>{name}</div>
      </div>
    </div>
  );
};
const Chip = ({ ll, k, o, text, col, up = 70 }: { ll: LL; k: Cam; o: number; text: string; col: string; up?: number }) => {
  if (o <= 0) return null; const [x, y] = see(ll, k);
  return <div style={{ position: "absolute", left: x, top: y - up, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * o})`, opacity: o, background: col, color: "#fff", fontFamily: FONT.display, fontWeight: 800, fontSize: 40, padding: "8px 22px", borderRadius: 40, boxShadow: "0 10px 22px rgba(20,20,30,.3)", whiteSpace: "nowrap" }}>{text}</div>;
};

/** The hook: a plane comes in over the sea and touches down at the airport, its shadow closing in beneath it. */
const FLIGHT: LL[] = [[34.688, 32.538], [34.697, 32.52], [34.7045, 32.504], [34.7102, 32.4925], [34.7128, 32.4868]];
const flightAt = (t: number): LL => {
  const n = FLIGHT.length - 1, x = Math.max(0, Math.min(1, t)) * n, i = Math.min(n - 1, Math.floor(x)), r = x - i;
  // a smooth curve through the points
  const p0 = FLIGHT[Math.max(0, i - 1)], p1 = FLIGHT[i], p2 = FLIGHT[i + 1], p3 = FLIGHT[Math.min(n, i + 2)];
  const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * r + (2 * a - 5 * b + 4 * c - d) * r * r + (3 * b - a - 3 * c + d) * r * r * r);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
};
const PlaneShape = ({ fill, stroke }: { fill: string; stroke?: string }) => (
  <path d="M0 -62 C 7 -62 10 -48 10 -34 L 10 -14 L 62 14 L 62 24 L 10 12 L 9 40 L 26 52 L 26 60 L 0 54 L -26 60 L -26 52 L -9 40 L -10 12 L -62 24 L -62 14 L -10 -14 L -10 -34 C -10 -48 -7 -62 0 -62 Z" fill={fill} stroke={stroke} strokeWidth={stroke ? 3 : 0} strokeLinejoin="round" />
);
const Plane = ({ f, k, from, to }: { f: number; k: Cam; from: number; to: number }) => {
  const raw = (f - from) / (to - from); if (raw < 0 || raw > 1.5) return null;
  const t = 1 - Math.pow(1 - Math.min(1, raw), 1.7);
  const g = flightAt(t), g2 = flightAt(Math.min(1, t + 0.02)), [x, y, s] = see(g, k), [x2, y2] = see(g2, k);
  const alt = 520 * Math.pow(1 - t, 1.5), ang = t > 0.97 ? Math.atan2(see(flightAt(1), k)[0] - see(flightAt(0.97), k)[0], -(see(flightAt(1), k)[1] - see(flightAt(0.97), k)[1])) : Math.atan2(x2 - x, -(y2 - y));
  const size = (1.25 + 2.3 * (1 - t)) * s, out = raw > 1 ? 1 - Math.min(1, (raw - 1) / 0.3) : 1, deg = (ang * 180) / Math.PI;
  const trail = [0.05, 0.1, 0.15, 0.2, 0.26, 0.32].map((b) => { const tt = Math.max(0, t - b); const p = see(flightAt(tt), k); return [p[0], p[1] - 520 * Math.pow(1 - tt, 1.5), b] as const; });
  const ring = raw > 0.98 ? Math.min(1, (raw - 0.98) / 0.35) : 0;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: out, overflow: "visible" }}>
      <defs><filter id="psh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={3 + 12 * (1 - t)} /></filter></defs>
      {ring > 0 ? <ellipse cx={x} cy={y} rx={30 + 150 * ring} ry={(30 + 150 * ring) * 0.42} fill="none" stroke="#fff" strokeWidth={6 * (1 - ring)} opacity={1 - ring} /> : null}
      <g transform={`translate(${x} ${y}) scale(${size * (0.85 + 0.15 * t)} ${size * 0.55 * (0.85 + 0.15 * t)}) rotate(${deg})`} opacity={0.16 + 0.3 * t} filter="url(#psh)"><PlaneShape fill="#1b2430" /></g>
      {trail.map(([tx, ty, b], i) => <circle key={i} cx={tx} cy={ty} r={(10 - i) * s} fill="#fff" opacity={(0.5 - b * 1.4) * (1 - t * 0.6)} />)}
      <g transform={`translate(${x} ${y - alt}) scale(${size} ${size * (0.62 + 0.1 * (1 - t))}) rotate(${deg})`}><PlaneShape fill="#fff" stroke="#1D1D1F" /><path d="M0 -62 C 7 -62 10 -48 10 -34 L -10 -34 C -10 -48 -7 -62 0 -62 Z" fill={C.sun} /></g>
    </svg>
  );
};
/** The airport as people see it when they walk out: a big photo that stands up where the plane came down. */
const Arrival = ({ f, k, a, b }: { f: number; k: Cam; a: number; b: number }) => {
  const o = interpolate(f, [a, a + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 1.25, 0.4, 1) }) * (1 - seg(f, b, b + 8));
  if (o <= 0) return null;
  const [x, y] = see(AIRPORT, k), w = 760, cx = Math.max(w / 2 + 40, Math.min(W - w / 2 - 40, x));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, o * 1.6) }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M${x} ${y} L${cx - 40} ${y - 170} L${cx + 40} ${y - 170} Z`} fill="#fff" /></svg>
      <div style={{ position: "absolute", left: cx - w / 2, top: y - 170, transform: `translateY(-100%) scale(${0.7 + 0.3 * o})`, transformOrigin: `${x - (cx - w / 2)}px 100%`, width: w, background: "#fff", borderRadius: 34, padding: 12, boxSizing: "border-box", boxShadow: "0 40px 70px rgba(20,25,40,.4), 0 3px 0 rgba(0,0,0,.06)" }}>
        <div style={{ width: w - 24, height: 430, borderRadius: 24, overflow: "hidden" }}>
          <Img src={staticFile("d02/airport.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.06 + 0.1 * seg(f, a, b + 8)})`, transformOrigin: "40% 45%" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 14px 8px" }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: C.sun }} />
          <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 44, letterSpacing: -1.2, color: C.ink }}>Paphos Airport</span>
        </div>
      </div>
    </div>
  );
};

/** The site in the hand: Dami's own recording (search, pick the hotel, what's around). The phone's status bar is cropped and ours drawn. */
const Hand = ({ f, y, from, rate }: { f: number; y: number; from: number; rate: number }) => {
  const w = 780, h = 1560, bez = 16, sw = w - bez * 2, crop = 200 * (sw / 1206), status = 64;
  return (
    <div style={{ position: "absolute", left: 150, top: y, width: w, height: h, filter: "drop-shadow(0 40px 60px rgba(10,20,40,.5))" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 86, background: "linear-gradient(135deg,#3a3d44 0%,#16181c 38%,#0c0d10 62%,#2b2e34 100%)" }} />
      <div style={{ position: "absolute", left: bez, top: bez, width: sw, height: h - bez * 2, borderRadius: 72, overflow: "hidden", background: C.night }}>
        {f >= from ? <Sequence from={from} layout="none"><OffthreadVideo src={staticFile("d02/thalassa.mp4")} muted playbackRate={rate} style={{ position: "absolute", left: 0, top: status - crop, width: sw }} /></Sequence> : null}
        <div style={{ position: "absolute", left: 0, top: 0, width: sw, height: status, background: C.night, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", boxSizing: "border-box", fontFamily: FONT.body, fontWeight: 600, fontSize: 28, color: C.nightInk }}>
          <span>9:41</span>
          <span style={{ position: "absolute", left: sw / 2 - 90, top: 12, width: 180, height: 44, borderRadius: 22, background: "#000" }} />
          <span style={{ width: 44, height: 20, borderRadius: 6, border: `2px solid ${C.nightMuted}`, boxSizing: "border-box" }} />
        </div>
      </div>
    </div>
  );
};

type Beat = { from: number; to: number; eyebrow: string; col: string; title: string[]; rows?: [number, string][] };
const BEATS: Beat[] = [
  { from: -1, to: say("you're") - 0.25, eyebrow: "JUST LANDED", col: C.sun, title: ["Just landed", "in Paphos?"] },
  { from: say("you're") - 0.1, to: T.near - 0.2, eyebrow: "GOOD NEWS", col: C.sun, title: ["You're not far", "from your holiday."] },
  { from: T.near, to: T.family - 0.2, eyebrow: "FROM PAPHOS AIRPORT", col: C.sun, title: ["Paphos, 20 minutes.", "Coral Bay, 30."] },
  { from: T.family, to: T.rank - 0.2, eyebrow: "FAMILY OR FRIENDS", col: C.ink, title: ["Pre-book", "your taxi."], rows: [[T.driver, "Your driver waits in arrivals"], [T.sixty, "€60–75 to Coral Bay (estimate)"]] },
  { from: T.rank, to: T.budget - 0.2, eyebrow: "HAVEN'T BOOKED", col: C.ink, title: ["Taxi rank,", "right outside."] },
  { from: T.budget, to: T.heading - 0.2, eyebrow: "ON A BUDGET", col: C.sun, title: ["Remember", "two numbers."], rows: [[T.b612, "612 for Kato Paphos"], [T.b613, "613 for the old town"]] },
  { from: T.heading, to: T.once - 0.2, eyebrow: "HEADING TO CORAL BAY", col: LINE["615"], title: ["612, then", "change to 615."], rows: [[T.b615 + 1.0, "Beaches all along the way"], [T.allow, "Allow around an hour"]] },
];

export const Paphos: React.FC = () => {
  const f = useCurrentFrame();
  const sec = (f - LEAD) / 30;
  const k = camAt(sec);
  const S_ = (a: number, b: number) => seg(f, at(a), at(b));
  const pop = (a: number, len = 0.45) => interpolate(f, [at(a), at(a + len)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 1.3, 0.4, 1) });
  const gone = (a: number) => 1 - S_(a, a + 0.35);
  const [cu, cv] = uv(k.c);
  const outro = S_(T.once - 0.1, T.once + 0.5);
  // how far each line has been drawn
  const taxiTown = S_(T.near + 0.6, T.near + 2.2), taxiCoral = S_(T.coral - 0.1, T.coral + 1.6);
  const taxiOff = gone(T.budget - 0.4);
  const ride = S_(T.pre - 0.3, T.rank - 0.6);
  const l612 = S_(T.b612, T.kato + 1.2), l613 = S_(T.b613, T.old + 0.5), l615 = S_(T.change + 0.3, T.allow + 0.2);
  const draw = (id: string, t: number, col: string, w = 15, o = 1) => t > 0 && o > 0 ? (
    <g opacity={o}>
      <path d={PATH[id]} fill="none" stroke="rgba(40,30,10,.3)" strokeWidth={w + 6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} transform="translate(5 9)" filter="url(#sh)" />
      <path d={PATH[id]} fill="none" stroke="#fff" strokeWidth={w + 9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
      <path d={PATH[id]} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
    </g>
  ) : null;
  const stopsOf = (id: string, t: number, o = 1) => t > 0 ? STOPS[id].map(([n, ll], i, a) => { const [x, y] = uv(ll); return i / (a.length - 1) <= t + 0.02 ? <circle key={id + i} cx={x} cy={y} r={5} fill="#fff" opacity={o} /> : null; }) : null;
  /** A small vehicle seen from above, riding the head of its line. */
  const head = (id: string, t: number, col: string, kind: "bus" | "taxi" = "bus") => {
    if (t <= 0.004 || t >= 1) return null;
    const [x, y] = alongRoute(ROUTE[id], t), [x2, y2] = alongRoute(ROUTE[id], Math.min(1, t + 0.006));
    const a = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, L = kind === "bus" ? 78 : 56, B = kind === "bus" ? 34 : 30;
    return (
      <g transform={`translate(${x} ${y}) rotate(${a}) scale(${Math.max(1, Math.min(2.4, 1.05 / k.z))})`}>
        <rect x={-L / 2 + 5} y={-B / 2 + 9} width={L} height={B} rx={10} fill="rgba(30,25,10,.3)" filter="url(#sh)" />
        <rect x={-L / 2} y={-B / 2} width={L} height={B} rx={kind === "bus" ? 9 : 12} fill={kind === "bus" ? col : "#1D1D1F"} stroke="#fff" strokeWidth={5} />
        {kind === "bus" ? <><rect x={L / 2 - 20} y={-B / 2 + 6} width={10} height={B - 12} rx={3} fill="#DDEFFB" /><rect x={-L / 2 + 10} y={-B / 2 + 7} width={L - 40} height={B - 14} rx={4} fill="rgba(255,255,255,.28)" /></>
          : <><rect x={-6} y={-B / 2 + 6} width={20} height={B - 12} rx={4} fill="#DDEFFB" /><rect x={-16} y={-5} width={9} height={10} rx={2} fill="#F7C948" /></>}
      </g>
    );
  };
  const beat = BEATS.find((b) => sec >= b.from - 0.05 && sec < b.to + 0.4);
  const beachO = (ll: LL, i: number) => { const a = ll[0] > 34.768 ? T.b615 + 0.3 + (ll[0] - 34.768) * 22 : T.kato - 0.6 + i * 0.05; return pop(a, 0.4); };

  return (
    <AbsoluteFill style={{ background: "#7FB2D6" }}>
      <Fonts />
      <Sequence from={LEAD}><Audio src={staticFile("audio/d02/vo.mp3")} /></Sequence>
      <Sequence from={0} durationInFrames={54}><Audio src={staticFile("audio/d02/whoosh.mp3")} volume={0.16} /></Sequence>
      <Sequence from={at(1.42)} durationInFrames={20}><Audio src={staticFile("audio/d02/thump.mp3")} volume={0.3} /></Sequence>
      {[1.5, T.near + 1.9, T.coral + 1.3, T.rank2, T.kato, T.kato + 0.25, T.kato + 2.5, T.old - 0.2, T.take + 1.2, T.change - 0.35, T.allow - 0.9].map((a) => <Sequence key={a} from={at(a)} durationInFrames={12}><Audio src={staticFile("audio/d02/pop.mp3")} volume={0.1} /></Sequence>)}

      {outro < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - outro }}>
          <div style={{ position: "absolute", inset: 0, perspective: PERSP, perspectiveOrigin: `${W / 2}px ${k.cy}px` }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformOrigin: "0 0", transform: `translate(${W / 2}px, ${k.cy}px) rotateX(${k.tilt}deg) scale(${k.z}) translate(${-cu}px, ${-cv}px)` }}>
              <div style={{ position: "absolute", left: -6000, top: -6000, width: PW + 12000, height: PH + 12000, background: "#86B5D6" }} />
              <div style={{ position: "absolute", left: -6000, top: -6000, width: PW + 12000, height: 6000 - PAD + 40, background: "#F1E9DA" }} />
              <div style={{ position: "absolute", left: PW + PAD - 40, top: -6000, width: 6000, height: PH + 6000, background: "#F1E9DA" }} />
              <Img src={staticFile("d02/base.jpg")} style={{ position: "absolute", left: -PAD, top: -PAD, width: PW + PAD * 2, height: PH + PAD * 2, maxWidth: "none" }} />
              <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                <defs><filter id="sh" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7" /></filter></defs>
                {BEACHES.map(([n, ll], i) => { const o = beachO(ll, i); if (o <= 0) return null; const [x, y] = uv(ll); return <g key={n} transform={`translate(${x} ${y}) scale(${o})`}><circle r={24} fill="#F7C948" opacity={0.3} /><circle r={12} fill="#F7C948" stroke="#fff" strokeWidth={5} /></g>; })}
                {draw("taxiCoral", taxiCoral, LINE.taxi, 11, taxiOff)}
                {draw("taxiTown", taxiTown, LINE.taxi, 11, taxiOff * (1 - S_(T.family, T.family + 0.5)))}
                {taxiOff > 0 && ride > 0 && ride < 1 ? head("taxiCoral", ride, LINE.taxi, "taxi") : null}
                {draw("613", l613, LINE["613"])}{stopsOf("613", l613)}
                {draw("612", l612, LINE["612"])}{stopsOf("612", l612)}
                {draw("615", l615, LINE["615"])}{stopsOf("615", l615)}
                {head("612", l612, LINE["612"])}{head("613", l613, LINE["613"])}{head("615", l615, LINE["615"])}
              </svg>
            </div>
          </div>
          {/* distance haze: the far land fades into the sky, which is most of what makes it feel deep */}
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1000, background: "linear-gradient(180deg,#CFE4F1 0%,#CFE4F1 40%,rgba(207,228,241,.86) 58%,rgba(207,228,241,.4) 80%,rgba(207,228,241,0) 100%)" }} />

          <Plane f={f} k={k} from={0} to={at(1.45)} />
          <Arrival f={f} k={k} a={at(1.5)} b={at(say("far"))} />
          <Pin ll={AIRPORT} k={k} o={pop(say("far") + 0.25) * gone(T.rank2 - 0.2)} name="Paphos Airport" big h={130} />
          <Pin ll={KATO} k={k} o={pop(T.near + 1.9) * gone(T.family - 0.3)} name="Paphos" sub={`${Math.round(KM.taxiTown)} km · about 20 min`} h={150} />
          <Pin ll={CORAL} k={k} o={pop(T.coral + 1.3) * gone(T.rank - 0.4)} name="Coral Bay" sub={`${Math.round(KM.taxiCoral)} km · about 30 min`} h={90} />
          <Pin ll={AIRPORT} k={k} o={pop(T.rank2) * gone(T.budget)} name="Taxi rank" sub="Right outside arrivals" big h={170} />

          <Chip ll={alongRouteLL("612", 0.68)} k={k} o={pop(T.b612 + 0.5) * gone(T.heading - 0.2)} text="612" col={LINE["612"]} />
          <Pin ll={[34.7455, 32.4282]} k={k} o={pop(T.kato) * gone(T.heading - 0.2)} name="Kato Paphos" col={LINE["612"]} h={90} />
          <Photo ll={CASTLE} k={k} o={pop(T.kato + 0.25) * gone(T.kato + 2.3)} src="d02/castle.jpg" name="Paphos Castle" h={200} dx={70} />
          <Photo ll={MOSAICS} k={k} o={pop(T.kato + 2.5) * gone(T.heading + 0.25)} src="d02/mosaics.jpg" name="Paphos mosaics" h={210} dx={80} />
          <Chip ll={alongRouteLL("613", 0.8)} k={k} o={pop(T.b613 + 0.5) * gone(T.heading - 0.2)} text="613" col={LINE["613"]} />
          <Pin ll={OLD} k={k} o={pop(T.old - 0.2) * gone(T.heading - 0.1)} name="Old town" sub="Karavella station" col={LINE["613"]} h={120} />

          <Photo ll={TOMBS} k={k} o={pop(T.change - 0.35) * gone(T.b615 + 1.7)} src="d02/tombs.jpg" name="Tombs of the Kings" h={300} dx={150} />
          <Pin ll={STATION} k={k} o={pop(T.take + 1.2) * gone(T.b615 + 0.8)} name="Change here" sub="Tombs of the Kings station" h={120} />
          <Chip ll={alongRouteLL("615", 0.5)} k={k} o={pop(T.b615 + 0.6) * gone(T.once - 0.6)} text="615" col={LINE["615"]} />
          <Photo ll={CORALBEACH} k={k} o={pop(T.allow - 0.9) * gone(T.once - 0.15)} src="d02/coral-bay.jpg" name="Coral Bay Beach" h={170} dx={-40} />

          {BEATS.map((b) => {
            const o = S_(b.from, b.from + 0.35) * (1 - S_(b.to, b.to + 0.3)); if (o <= 0) return null;
            return (
              <div key={b.eyebrow} style={{ position: "absolute", left: 64, top: 290, right: 64, opacity: o, transform: `translateY(${(1 - S_(b.from, b.from + 0.35)) * 14}px)` }}>
                <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: b.col }}>{b.eyebrow}</div>
                {b.title.map((t) => <div key={t} style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 96, letterSpacing: -4, lineHeight: 1.04, color: C.ink }}>{t}</div>)}
                {(b.rows || []).map(([a, t]) => { const r = S_(a, a + 0.35); return <div key={t} style={{ opacity: r, transform: `translateY(${(1 - r) * 10}px)`, marginTop: 14, fontFamily: FONT.body, fontWeight: 600, fontSize: 42, color: C.ink, borderLeft: `6px solid ${b.col}`, paddingLeft: 18 }}>{t}</div>; })}
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}

      {outro > 0 && f < at(T.dot + 0.4) ? (
        <AbsoluteFill style={{ opacity: outro }}>
          <Img src={staticFile("d02/coral-bay.jpg")} style={{ position: "absolute", width: W, height: H, objectFit: "cover", transform: `scale(${1.08 + 0.05 * S_(T.once, T.dot)})` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(10,16,26,.62),rgba(10,16,26,.32) 45%,rgba(10,16,26,.7))" }} />
          <div style={{ position: "absolute", left: 64, top: 290, opacity: S_(T.once + 0.2, T.once + 0.6) }}>
            <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.sunNight }}>ONCE YOU'VE ARRIVED</div>
            <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 92, letterSpacing: -3, color: C.paper }}>{sec < T.every ? "Find your hotel." : sec < T.all ? "Everything you need." : "All in one place."}</div>
          </div>
          <Hand f={f} from={at(T.find - 0.2)} rate={21.4 / (T.dot + 0.3 - (T.find - 0.2))} y={interpolate(S_(T.once + 0.4, T.once + 1.2), [0, 1], [1960, 470])} />
        </AbsoluteFill>
      ) : null}

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <EndCard f={f} from={at(T.dot - 0.1)} W={W} H={H} link="welovecy.com" sub="Find your hotel. See what's around." line="Works like an app on your phone." credit="Map: OpenStreetMap contributors · Times and taxi prices are estimates, December 2026 · Photo credits: welovecy.com/credits" />
      </svg>
    </AbsoluteFill>
  );
};
function alongRouteLL(id: string, t: number): LL { const [u, v] = alongRoute(ROUTE[id], t); return [BOX[3] - v / S, BOX[0] + u / KX]; }
