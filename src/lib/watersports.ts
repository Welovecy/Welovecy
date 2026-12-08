import ws from "@data/watersports.json";

export type WsCentre = {
  i: string; area: string; n: string; at: string; ph?: string; web?: string; beach?: string; listing?: string;
  acts?: string[]; note?: string; member?: boolean; srcs: { t: string; u: string }[];
};
export const WS_AREAS = ws.areas as { id: string; name: string; line: string }[];
export const WS_CENTRES = ws.items as WsCentre[];
export const WS_KITE = ws.kite as WsCentre[];
export const WS_TIPS = ws.tips as { t: string; src: { t: string; u: string } }[];

/** Centres on one of our beach listings, for the line on the beach's own page. */
export const centresOnBeach = (id: string): WsCentre[] => WS_CENTRES.filter((c) => c.beach === id);
