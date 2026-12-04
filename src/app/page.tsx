import { Community } from "@/components/Community";
import Link from "next/link";
import { DESTINATIONS, EXPERIENCES, INTERESTS, getPlace, photoFor } from "@/lib/data";
import { ExperienceCard } from "@/components/Cards";
import { Rail, cardImg, type RailItem } from "@/components/Rail";
import { HeroStage } from "@/components/HeroStage";
import { WhereSearch } from "@/components/WhereSearch";
import { HomeBase } from "@/components/HomeBase";
import { QuestionOfTheDay } from "@/components/Quiz";
import { HeroDemo, type DemoStop } from "@/components/HeroDemo";
import { BUS, BUSINESSES, POIS, getBusiness, getDest, isStay, listingHref, spots } from "@/lib/data";
import { essentials } from "@/lib/around";
import { WALK_MAX_KM, driveMinutes, walkMinutes } from "@/lib/geo";
import { ESSENTIAL_LABEL, KINDS } from "@/lib/kinds";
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

/** Real hotels in each holiday area, in the order guests ask about them. [id, name to type] */
const SHOWCASE: [string, string][] = [
  ["cy-00052", "Olympic Lagoon"], ["cy-02787", "Cap St Georges"], ["wlc-0001", "Sunrise Pearl"],
  ["cy-01758", "Parklane"], ["cy-00691", "Radisson Blu"],
];

/** "Pharmacy" for pharmacies listed under the pharmacist's Greek name; chain branches lose their street. */
function displayName(kind: string, n: string) {
  if (kind === "pharmacy" && /[\u0370-\u03ff]/.test(n)) return "Pharmacy";
  if (kind === "market") return n.split(",")[0].trim();
  return n;
}

function demoStops(): DemoStop[] {
  const pool = spots();
  const hotels: DemoStop[] = SHOWCASE.map(([id, short]) => ({ b: getBusiness(id), short })).filter((x) => x.b?.ll).map(({ b, short }) => ({
    name: short,
    area: (b!.tw && b!.tw !== "Not specified" ? b!.tw : getDest(b!.d)?.name) ?? "",
    href: `${listingHref(b!.i)}/around`,
    rows: essentials(b!.ll!, pool, b!.i).filter((e) => e.near).map((e) => ({
      k: e.kind,
      label: ((l) => l.charAt(0).toUpperCase() + l.slice(1))((ESSENTIAL_LABEL[e.kind] ?? "").replace("Nearest ", "")),
      name: displayName(e.kind, e.near!.s.n),
      time: `${e.near!.d <= WALK_MAX_KM ? walkMinutes(e.near!.d) : driveMinutes(e.near!.d)} min`,
      mode: (e.near!.d <= WALK_MAX_KM ? "walk" : "drive") as "walk" | "drive",
      color: KINDS[e.kind].c,
      extra: e.kind === "bus" && e.near!.s.rt?.length ? `Bus ${e.near!.s.rt.slice(0, 3).join(", ")}` : undefined,
    })),
  }));
  const fmt = (n: number) => n.toLocaleString("en-GB");
  const beaches = POIS.filter((r) => r.k === "beach");
  const final: DemoStop = {
    name: "We Love Cyprus", area: "Your guide to the whole island", href: "/destinations",
    pre: "All of Cyprus,", typed: "in one place", post: ".", cta: "Start exploring",
    rows: [
      { k: "beach", label: "Beaches", name: `${fmt(beaches.length)} public beaches, Blue Flag marked`, time: "", color: KINDS.beach.c },
      { k: "stay", label: "Places to stay", name: `${fmt(BUSINESSES.filter(isStay).length)} licensed hotels and apartments`, time: "", color: KINDS.sight.c },
      { k: "eat", label: "Eat & drink", name: `${fmt(BUSINESSES.filter((b) => !isStay(b)).length)} restaurants, cafés and bars`, time: "", color: KINDS.eat.c },
      { k: "pharmacy", label: "Essentials", name: "Pharmacies, clinics, supermarkets", time: "", color: KINDS.pharmacy.c },
      { k: "bus", label: "Buses", name: `${fmt(Object.keys(BUS.routes).length)} routes and airport transfers`, time: "", color: KINDS.bus.c },
    ],
  };
  return [...hotels, final];
}

const BEACHES: [string, string][] = [
  ["nissi", "Soft sand and shallow water, a short walk from Ayia Napa."],
  ["fig-tree-bay", "Calm, clear water and an islet to swim to."],
  ["konnos", "A sheltered turquoise cove below the pines."],
  ["makronissos", "Quieter coves with ancient tombs nearby."],
];
const MUST: [string, string][] = [
  ["cape-greco", "Cliffs, caves and the clearest blue on the east coast."],
  ["aphrodite-rock", "Where the goddess of love rose from the waves."],
  ["kato-paphos", "Roman mosaics a short walk from the harbour."],
  ["lefkara", "Lace, silver and stone lanes in the hills above Larnaca."],
];

function picks(list: [string, string][]): RailItem[] {
  return list.map(([slug, why]) => {
    const p = getPlace(slug); if (!p) return null;
    const ph = photoFor(`place-${slug}`);
    return { href: `/places/${slug}`, img: cardImg(ph?.u), alt: ph?.t, title: p.name, sub: why, tint: p.tint };
  }).filter(Boolean) as RailItem[];
}
const AREAS: RailItem[] = DESTINATIONS.map((d) => {
  const ph = photoFor(`dest-${d.id}`);
  return { href: `/destinations/${d.id}`, img: cardImg(ph?.u), alt: ph?.t, title: d.name.replace(/ & .*$/, ""), sub: d.line, tint: d.tint };
});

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
      <section className="wrap" aria-label="What's around your hotel" style={{ paddingTop: 28 }}>
        <div className="sec-head"><h2 style={{ fontSize: 24 }}>Staying somewhere? See what&apos;s around you.</h2></div>
        <div className="hero2 hero2-second">
          <HeroStage photo={photoFor("home-hero")} label="Aphrodite's Rock at sunset" tint="#7E8EA0" />
          <div className="hero2-inner">
            <HeroDemo stops={demoStops()} />
            <WhereSearch placeholder="Your hotel, town or beach" hint="Walking and driving times are estimates. For example Protaras, Nissi Beach or Paphos." />
          </div>
        </div>
        <div className="intro-line">
          <p>Legend says Aphrodite rose from the sea here. Millions of us have been falling for this island ever since. <span className="muted">Come find your own reason.</span></p>
        </div>
      </section>
      <Rail id="areas" title="Where to?" items={AREAS} tall />
      <Rail id="beach" title="Beaches to start with" more={["All 132", "/beaches"]} items={picks(BEACHES)} />
      <Rail id="must" title="Must-see" more={["See all", "/must-see"]} items={picks(MUST)} />
      <section className="wrap rail-sec" aria-labelledby="h-int">
        <h2 id="h-int" className="dsec-h">Explore by interest</h2>
        <div className="int-row">
          {INTERESTS.map((i) => <Link key={i.id} className="int-tile" href={`/things/${i.id}`}><b>{i.name}</b><small>{i.line}</small></Link>)}
        </div>
      </section>
      <section className="wrap rail-sec" aria-labelledby="h-play">
        <div className="dsec-row"><h2 id="h-play" className="dsec-h">How well do you know Cyprus?</h2><Link href="/quiz" className="dlink">Quiz <span aria-hidden="true">›</span></Link></div>
        <QuestionOfTheDay />
      </section>
      {EXPERIENCES.length ? (
        <section className="wrap rail-sec" aria-labelledby="h-people">
          <div className="dsec-row"><h2 id="h-people" className="dsec-h">Meet the people behind the places</h2><Link href="/stories" className="dlink">All <span aria-hidden="true">›</span></Link></div>
          <div className="grid-3">{EXPERIENCES.map((e) => <ExperienceCard key={e.slug} e={e} />)}</div>
        </section>
      ) : null}
      <Community />
    </>
  );
}
