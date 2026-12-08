import type { AroundKind } from "@/lib/types";
import { KINDS } from "@/lib/kinds";

/** Line glyphs for each kind of place: drawn on a 24px grid, stroke only, so they sit well at any size. */
const D: Partial<Record<AroundKind | "stay", string>> = {
  beach: "M12 3a8 8 0 0 0-8 8h16a8 8 0 0 0-8-8ZM12 11v9M3 21c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1",
  sight: "M4 20h16M5 20V10M9.5 20V10M14.5 20V10M19 20V10M3 10l9-6 9 6Z",
  family: "M12 3a5 5 0 0 1 5 5c0 3.5-5 7-5 7s-5-3.5-5-7a5 5 0 0 1 5-5ZM12 15v6",
  activity: "M3 15c2 0 2-2 4.5-2S10 15 12 15s2.5-2 4.5-2S19 15 21 15M3 19c2 0 2-2 4.5-2S10 19 12 19s2.5-2 4.5-2S19 19 21 19M15 4l3 3-6 4",
  nature: "M12 3l6 9h-4l4 6H6l4-6H6ZM12 18v3",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v6M12 7.5v.5",
  eat: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11",
  night: "M5 4h14l-7 8ZM12 12v8M8 20h8",
  stay: "M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  pharmacy: "M12 4v16M4 12h16",
  health: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z",
  market: "M3 4h2l2.5 11h11L21 7H6.5M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  bus: "M6 17V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v11ZM6 11h12M8 20v-3M16 20v-3M8.5 14h.01M15.5 14h.01",
  fuel: "M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 2v7a1.5 1.5 0 0 0 3 0V9l-3-3",
  carhire: "M5 16V11l2-5h10l2 5v5ZM5 16v3M19 16v3M5 11h14M8 13.5h.01M16 13.5h.01",
};

/** Old letter badges ("H", "E", "B") mapped to the kind glyph that replaces them. */
export const MONO_KIND: Record<string, AroundKind> = { B: "beach", H: "stay", E: "eat", N: "night", S: "sight", "+": "pharmacy" };

/** A clay pot, for village makers and hands-on crafts. */
const MAKER = "M9 3h6M10 3v3C7 7 5 9.5 5 13a7 7 0 0 0 14 0c0-3.5-2-6-5-7V3M6.5 15h11";
const MAKER_C = "#B4652E";
/** A flag on a green, for golf. */
const GOLF = "M8 21V3l9 4-9 4M4 21c2-1.5 6-2 8-2s6 .5 8 2";
const GOLF_C = "#3F7D4E";
/** A wine glass, for wineries. */
const WINE = "M8 3h8l-.5 5a3.5 3.5 0 0 1-7 0ZM12 11.5V20M8.5 20h7";
const WINE_C = "#8A3B52";

/** A rider on a zipline, for rope parks and adventure parks. */
const ADV = "M3 4l18 6M12 7v4M12 15.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9 21l3-5.5 3 5.5";
/** A horseshoe, for riding stables. */
const RIDE = "M6 3v8a6 6 0 0 0 12 0V3M4.5 3h3M16.5 3h3M8.5 8v.01M15.5 8v.01M9.5 13.5v.01M14.5 13.5v.01";
/** A lotus, for spas and day passes. */
const SPA = "M12 20c-4 0-8-2-9-6 3 0 6 1 9 6 3-5 6-6 9-6-1 4-5 6-9 6ZM12 20c-2-3-2-9 0-13 2 4 2 10 0 13Z";
/** Glyph and colour for themed records; the plain kind glyph otherwise. */
/** A star, for planetariums and observatories. */
const STAR = "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z";
/** A sailing boat, for boat trips and cruises. */
const WAVES = "M3 8c2.2 0 2.2-2 4.5-2S9.8 8 12 8s2.2-2 4.5-2S18.8 8 21 8M3 13c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.2-2 4.5-2 2.3 2 4.5 2M3 18c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.2-2 4.5-2 2.3 2 4.5 2";
const BOAT = "M12 3v13M12 4.5l6 10h-6M11 7l-5 7.5h5M3 18h18l-2.5 3h-13Z";
export type IconV = "maker" | "golf" | "wine" | "adventure" | "riding" | "wellness" | "stars" | "family" | "boats" | "waves";
const V: Record<IconV, [string, string]> = {
  maker: [MAKER, MAKER_C], golf: [GOLF, GOLF_C], wine: [WINE, WINE_C],
  boats: [BOAT, "#1F6FA8"], waves: [WAVES, "#1787A6"], stars: [STAR, "#3B4A8C"], family: [D.family!, KINDS.family.c],
  adventure: [ADV, "#C2562A"], riding: [RIDE, "#8A5A35"], wellness: [SPA, "#3E8582"],
};
/** The variant a record should show: makers, golf, or its release-3 theme. */
export const iconV = (r: { maker?: boolean; golf?: boolean; th?: string }): IconV | undefined =>
  r.maker ? "maker" : r.golf ? "golf" : (r.th as IconV | undefined);

export function KindIcon({ k, size = 40, maker = false, golf = false, wine = false, v }: { k: AroundKind; size?: number; maker?: boolean; golf?: boolean; wine?: boolean; v?: IconV }) {
  const K = KINDS[k];
  const vv: IconV | undefined = v ?? (maker ? "maker" : golf ? "golf" : wine ? "wine" : undefined);
  const [d, c] = vv ? V[vv] : [D[k] ?? D.info!, K.c];
  return (
    <span className="kicon" aria-hidden="true" style={{ ["--kc" as string]: c, width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}
