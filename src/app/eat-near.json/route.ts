import { NextResponse } from "next/server";
import { BUSINESSES } from "@/lib/data";
import { cyToday } from "@/lib/events";
import { cuisineLabel } from "@/lib/going";
import { OFFERS, whenText } from "@/lib/offers";
import { shutNow } from "@/lib/tonight";
import type { EatNearDoc, EatPlace } from "@/lib/eatNear";

/**
 * Every licensed place to eat or drink with an exact pin, for "Near me" on Eat and drink. Rough pins are left out,
 * because a walk estimate from one would be wrong, and so is any place that has said it is closed for the season.
 */
export const revalidate = 600;
const WHAT: Record<string, [string, EatPlace[6]]> = {
  restaurant: ["Restaurant", "eat"], taverna: ["Taverna", "eat"], cafe: ["Café", "cafe"], snack: ["Snack bar", "cafe"],
  bar: ["Bar", "out"], pub: ["Pub", "out"], club: ["Club", "out"], beachbar: ["Beach bar", "out"],
};
const r5 = (n: number) => Math.round(n * 1e5) / 1e5;

export function GET() {
  const day = cyToday();
  const eat = BUSINESSES.filter((b) => (b.g === "eat" || b.g === "cafe" || b.g === "night") && b.vt && WHAT[b.vt] && b.ll && !b.pr && !shutNow(b.hrs, b.winter, day))
    .map((b) => { const [what, g] = WHAT[b.vt!]; const cz = b.cz?.[0] ? cuisineLabel(b.cz[0]) : ""; return [r5(b.ll![0]), r5(b.ll![1]), b.n, what, b.i, b.d, g, ...(cz || b.winter?.open ? [cz] : []), ...(b.winter?.open ? [1 as const] : [])] as EatPlace; });
  const offers: Record<string, string> = {};
  for (const o of OFFERS) if (o.end >= day) offers[o.biz] = `${o.title} · ${whenText(o)}`;
  const doc: EatNearDoc = { day, eat, ...(Object.keys(offers).length ? { offers } : {}) };
  return NextResponse.json(doc, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } });
}
