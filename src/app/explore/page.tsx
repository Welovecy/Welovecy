import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { DESTINATIONS, photoFor } from "@/lib/data";
import { Photo } from "@/components/Photo";
import { ExploreTabs, ThisWeekend, Tiles } from "@/components/Explore";
import { featuresOn } from "@/lib/explore";
import { FeatureSlides } from "@/components/FeatureSlides";
import { ThingsRow } from "@/components/ThingsRow";
import { PlanCard } from "@/components/PlanCard";
import { overlaps, upcoming, weekend } from "@/lib/events";
import { addDays, cyToday } from "@/lib/duty";

export const metadata: Metadata = {
  title: "Explore Cyprus",
  description: "Beaches, villages, family days and must-see places across the Republic of Cyprus, plus events and festivals coming up.",
  openGraph: ogMeta("/explore"), alternates: { canonical: "/explore" },
};
/** Rebuilt hourly so "This weekend" always means this weekend. */
export const revalidate = 3600;

export default function Explore() {
  const today = cyToday();
  const wk = weekend(today);
  const days = [wk[0], addDays(wk[0], 1), wk[1]];
  const thisWeekend = upcoming(today).filter((e) => overlaps(e, wk[0], wk[1]));
  return (
    <div className="wrap ex">
      <h1 className="ex-h1">Explore Cyprus</h1>
      <ExploreTabs on="places" />

      <PlanCard where="explore" />

      <FeatureSlides slides={featuresOn(today)} />

      <Tiles />
      <ThingsRow where="Explore" />
      <ThisWeekend events={thisWeekend} days={days} />

      <section className="ex-sec" aria-labelledby="h-dest">
        <div className="ex-sec-head"><h2 id="h-dest">Pick an area</h2><Link href="/destinations">All areas</Link></div>
        <div className="ex-dests">
          {DESTINATIONS.map((d) => (
            <Link key={d.id} href={`/destinations/${d.id}`} className="ex-dest">
              <Photo photo={photoFor(`dest-${d.id}`)} label={d.name} tint={d.tint} ratio="3/4" />
              <b>{d.name}</b>
              <span>{d.line}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
