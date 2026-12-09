import type { Metadata } from "next";
import Link from "next/link";
import { FESTIVE_HREF, seasonOver } from "@/lib/festive";
import { EventsBrowser } from "@/components/Explore";
import { upcoming, weekend } from "@/lib/events";
import { addDays, cyToday } from "@/lib/duty";
import { Crumbs } from "@/components/Bits";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Christmas markets and villages in Cyprus 2026",
  description: "Every Christmas market and Christmas village we know of in Cyprus this season, with dates, times and where each one is, from organisers and the press.",
  alternates: { canonical: "/christmas-markets" },
  openGraph: ogMeta("/christmas-markets"),
};
/** Rebuilt hourly so finished markets drop off and "on now" stays true. */
export const revalidate = 3600;

/** Christmas season: markets and Christmas events up to Epiphany. */
export default function ChristmasMarkets() {
  const today = cyToday();
  const season = upcoming(today).filter((e) => (e.type === "christmas" || e.type === "market") && (e.start ?? "") <= "2027-01-06");
  return (
    <div className="wrap ex xmas">
      <Crumbs items={[["Home", "/"], ["Explore", "/explore"], ["Christmas markets"]]} />
      <header className="xmas-head">
        <p className="xmas-eye">Christmas 2026</p>
        <h1 className="ex-h1">Christmas markets in Cyprus</h1>
        <p className="xmas-lead">Nine Christmas villages in the hills, markets in the town squares, and a few one-day fairs worth planning a weekend around. Every date here comes from the organiser or the press, and we update the list as new ones are announced.</p>
      </header>
      <EventsBrowser events={season} today={today} wk={weekend(today)} month={addDays(today, 30)} title="Christmas markets and events" noun="Christmas markets and events" />
      {seasonOver() ? null : <p className="xmas-note">Looking for Christmas dinner or New Year&apos;s Eve at a hotel? <Link href={FESTIVE_HREF}>Christmas and New Year at hotels</Link>.</p>}
      <p className="xmas-note">Times can change with the weather. Check the organiser&apos;s page before you travel.</p>
    </div>
  );
}
