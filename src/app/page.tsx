import { Community } from "@/components/Community";
import Link from "next/link";
import { DESTINATIONS, photoFor } from "@/lib/data";
import { Rail, cardImg, type RailItem } from "@/components/Rail";
import { HomeBase } from "@/components/HomeBase";
import { HomeHero, QuickLinks } from "@/components/HomeHero";
import { ThingsRow } from "@/components/ThingsRow";
import { TodayCard } from "@/components/TodayCard";
import { thisWeekend } from "@/lib/weekend";
import { DISTRICTS, cyToday, dutyOn } from "@/lib/duty";
import { HomeAsk } from "@/components/HomeAsk";
import { HereCard } from "@/components/HereCard";
import { UpdateTile } from "@/components/Updates";
import { card, liveUpdates } from "@/lib/updates";
import { euro, fuelWeek } from "@/lib/fuel";
import { WinterStrip } from "@/components/WinterStrip";

/** Rebuilt every 10 minutes so tonight's pharmacy count is always today's. */
export const revalidate = 600;

const AREAS: RailItem[] = DESTINATIONS.map((d) => {
  const ph = photoFor(`dest-${d.id}`);
  return { href: `/destinations/${d.id}`, img: cardImg(ph?.u), alt: ph?.t, title: d.name.replace(/ & .*$/, ""), sub: d.line, tint: d.tint };
});

/**
 * The homepage, kept to what a visitor acts on (clean-up of 9 Dec 2026): ask, where am I, what is new, today,
 * things to do, the season, where to, the community. Beaches, must-see, villages and the quiz live on Explore;
 * "what's around your hotel" lives on Search.
 */
export default function Home() {
  return (
    <>
      <div className="wrap">
        <HomeHero still className="vhero-ask">
          <HomeAsk />
        </HomeHero>
        <div className="home-below">
          <HereCard districts={Object.fromEntries(DISTRICTS.flatMap((d) => d.dests.map((a) => [a, d.id] as [string, string])).reverse())} />
          {liveUpdates().length ? (
            <section className="home-up" aria-labelledby="h-home-up">
              <div className="sec-head"><h2 id="h-home-up">Island Updates</h2><Link href="/updates">See all</Link></div>
              <div className="up-list is-rail">{liveUpdates().slice(0, 3).map((u) => <UpdateTile key={u.slug} u={card(u)} compact />)}</div>
            </section>
          ) : null}
          <TodayCard
            date={cyToday()}
            pharmacies={Object.fromEntries(DISTRICTS.map((d) => [d.id, dutyOn(d.id, cyToday())?.length ?? 0]))}
            districtOf={Object.fromEntries(DISTRICTS.flatMap((d) => d.dests.map((a) => [a, d.id] as [string, string])).reverse())}
            weekend={thisWeekend().items.length + thisWeekend().runs.length}
            fuel={euro(fuelWeek().fuels.u95.avg, 3)}
          />
          <QuickLinks />
          <ThingsRow id="home-things" where="Home" />
          <p className="home-note">Answers come from our guide and official sources, with links to the pages behind them.</p>
        </div>
        <WinterStrip />
      </div>
      <HomeBase />
      <Rail id="areas" title="Where to?" items={AREAS} tall />
      <Community />
    </>
  );
}
