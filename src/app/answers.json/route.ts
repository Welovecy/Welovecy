import { NextResponse } from "next/server";
import { DISTRICTS, cyToday, dutyHours, dutyOn, fmtDay } from "@/lib/duty";
import { fuelWeek } from "@/lib/fuel";
import { EVENTS, overlaps, weekend, whenText } from "@/lib/events";
import type { Answers } from "@/lib/answers";

// The few facts the search box answers on its own ("pharmacy tonight", "fuel", "this weekend"), rebuilt every ten minutes.
export const revalidate = 600;

export function GET() {
  const day = cyToday();
  const duty: Answers["duty"] = {};
  for (const d of DISTRICTS) {
    const list = dutyOn(d.id, day);
    if (list) duty[d.id] = { name: d.name, list: list.map((x) => ({ town: x.te, addr: x.a, ph: x.ph })) };
  }
  const w = fuelWeek();
  const [from, to] = weekend(day);
  // what is only on this weekend first, then the shorter runs; the month-long Christmas villages come last
  const span = (e: (typeof EVENTS)[number]) => (Date.parse(e.end ?? e.start!) - Date.parse(e.start!)) / 864e5;
  const on = EVENTS.filter((e) => overlaps(e, from, to)).sort((a, b) => span(a) - span(b) || a.start!.localeCompare(b.start!));
  const body: Answers = {
    day, dayText: fmtDay(day), hours: dutyHours(day).text, duty,
    fuel: w ? { date: w.date, u95: w.fuels.u95.avg, diesel: w.fuels.diesel.avg, u95Prev: w.fuels.u95.prev, dieselPrev: w.fuels.diesel.prev } : null,
    weekend: { from, to, list: on.slice(0, 4).map((e) => ({ id: e.id, name: e.name, when: whenText(e), town: e.town })), more: Math.max(0, on.length - 4) },
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=600" } });
}
