import { NextResponse } from "next/server";
import { BUSINESSES } from "@/lib/data";
import { EVENTS, cyToday, overlaps } from "@/lib/events";
import { placeFor } from "@/lib/placeIndex";
import { TOWNS } from "@/lib/planner";
import { planTowns } from "@/lib/planTowns";
import { shutNow, type EatSpot, type TonightDoc } from "@/lib/tonight";
import type { LL } from "@/lib/types";

/**
 * What the evening card needs: today's events and every eating and drinking place with an exact pin
 * (rough pins are left out, because a walk estimate from one would be wrong). Rebuilt every ten minutes so
 * "today" stays today.
 */
export const revalidate = 600;
const KINDS = new Set(["restaurant", "taverna", "bar", "pub", "beachbar"]);
const r5 = (n: number) => Math.round(n * 1e5) / 1e5;

export function GET() {
  const day = cyToday();
  const eat: EatSpot[] = BUSINESSES.filter((b) => b.vt && KINDS.has(b.vt) && b.ll && !b.pr).map((b) => [r5(b.ll![0]), r5(b.ll![1]), b.n, b.vt!, b.i, ...(b.winter?.open ? [1 as const] : shutNow(b.hrs, b.winter, day) ? [-1 as const] : [])] as EatSpot);
  // where an event is: its own pin, or the middle of its town from our records (an estimate, only for "how far")
  const towns = [...TOWNS, ...planTowns()];
  const whereIs = (town: string): LL | undefined => towns.find((t) => t.n === town)?.ll ?? placeFor(town)?.e;
  const events = EVENTS.filter((e) => e.status === "confirmed" && overlaps(e, day, day)).map((e) => {
    const ll = e.ll ?? whereIs(e.town);
    return { id: e.id, name: e.name, town: e.town, district: e.district, ...(e.time ? { time: e.time } : {}), ...(ll ? { ll: [r5(ll[0]), r5(ll[1])] as LL } : {}), ...(ll && !e.ll ? { ap: 1 as const } : {}) };
  });
  const doc: TonightDoc = { day, events, eat };
  return NextResponse.json(doc, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } });
}
