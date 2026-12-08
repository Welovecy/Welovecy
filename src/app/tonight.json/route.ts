import { NextResponse } from "next/server";
import { BUSINESSES } from "@/lib/data";
import { EVENTS, cyToday, overlaps } from "@/lib/events";
import type { EatSpot, TonightDoc } from "@/lib/tonight";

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
  const eat: EatSpot[] = BUSINESSES.filter((b) => b.vt && KINDS.has(b.vt) && b.ll && !b.pr).map((b) => [r5(b.ll![0]), r5(b.ll![1]), b.n, b.vt!, b.i]);
  const events = EVENTS.filter((e) => e.status === "confirmed" && overlaps(e, day, day)).map((e) => ({ id: e.id, name: e.name, town: e.town, district: e.district, ...(e.time ? { time: e.time } : {}) }));
  const doc: TonightDoc = { day, events, eat };
  return NextResponse.json(doc, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } });
}
