import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { ADVENTURE_LIST, BOATS_LIST, GOLF_LIST, INDOOR_FUN_LIST, INTERESTS, MAKERS_LIST, PLACES, RIDING_LIST, STARS_LIST, WELLNESS_LIST, WINE_ROUTES, photoFor } from "@/lib/data";
import { BEACHES } from "@/lib/beachLists";
import { WS_CENTRES } from "@/lib/watersports";
import { PageHead } from "@/components/Bits";
import { Photo } from "@/components/Photo";
import { KindIcon, type IconV } from "@/components/KindIcon";
import { TodayLine } from "@/components/TodayLine";
import type { AroundKind } from "@/lib/types";

export const metadata: Metadata = {
  openGraph: ogMeta("/things"), title: "Things to do in Cyprus", description: "Beaches, nature, culture, food and wine, villages and family days out, plus boat trips, golf, wine routes, spa days and what to do when it rains." };

/** The photo that stands for each interest: a place of ours in that interest that has a photo we may use. */
const LEAD: Record<string, string[]> = { beaches: ["nissi", "fig-tree-bay", "konnos"], nature: ["cape-greco", "sea-caves", "akamas"], culture: ["kato-paphos", "tombs-kings", "kourion"], food: ["omodos", "lefkara"], villages: ["lefkara", "omodos", "tochni"], family: ["sea-caves", "fig-tree-bay"] };

export default function Things() {
  const interests = INTERESTS.map((i) => {
    const list = PLACES.filter((p) => p.interests.includes(i.id));
    const slug = [...(LEAD[i.id] ?? []), ...list.map((p) => p.slug)].find((s) => photoFor(`place-${s}`));
    const n = i.id === "beaches" ? BEACHES.length : list.length;
    return { ...i, photo: slug ? photoFor(`place-${slug}`) : undefined, tint: list.find((p) => p.slug === slug)?.tint ?? "#2E6E8E", count: i.id === "beaches" ? `${n} beaches` : `${n} places` };
  });
  const guides: { href: string; t: string; s: string; k: AroundKind; v?: IconV | "wine"; ev?: string }[] = [
    { href: "/today", t: "Plan my day", s: "A day from where you're staying, in one tap", k: "info" },
    { href: "/boat-trips", t: "Boat trips", s: `${BOATS_LIST.length} trips: Blue Lagoon swims, sunset cruises, glass-bottom boats`, k: "activity", v: "boats" },
    { href: "/water-sports", t: "Water sports", s: `${WS_CENTRES.length} licensed centres, beach by beach`, k: "activity", v: "waves" },
    { href: "/wine", t: "Wine routes", s: `All ${WINE_ROUTES.length} official routes, with wineries worth the drive`, k: "activity", v: "wine" },
    { href: "/makers", t: "Made in the village", s: `${MAKERS_LIST.length} makers: halloumi, clay, lace and honey`, k: "activity", v: "maker" },
    { href: "/golf", t: "Golf", s: `${GOLF_LIST.length} courses and ranges, beginners welcome`, k: "activity", v: "golf" },
    { href: "/spa-days", t: "Spa days", s: `${WELLNESS_LIST.length} places: a hammam, mountain springs, hotel day passes`, k: "activity", v: "wellness" },
    { href: "/indoor-fun", t: "Indoor fun", s: `${INDOOR_FUN_LIST.length} places for rain or heat`, k: "activity", v: "family" },
    { href: "/unesco", t: "UNESCO World Heritage", s: "Paphos, Choirokoitia and the ten painted churches of Troodos", k: "sight" },
    { href: "/adventure", t: "Adventure parks", s: `${ADVENTURE_LIST.length} places: ropes, ziplines and climbing`, k: "activity", v: "adventure" },
    { href: "/horse-riding", t: "Horse riding", s: `${RIDING_LIST.length} places: lessons and trail rides`, k: "activity", v: "riding" },
    { href: "/stargazing", t: "Stargazing", s: `${STARS_LIST.length} places: a planetarium and telescopes`, k: "activity", v: "stars" },
    { href: "/partners/stardust-variety-show", t: "A night at the show", s: "Stardust: comedy, costumes and dinner. Advertising partner", k: "night", ev: "stardust-variety-show:things" },
  ];
  return (
    <>
      <PageHead title="Things to do" lead="Start with what you love: six ways into the island, each with the places worth your day. Then the guides that go deeper, from boat trips to what to do when it rains." crumbs={[["Home", "/"], ["Things to do"]]} />
      <section className="wrap pad-top things">
        <TodayLine />
        <h2 className="ios-h">Start with what you love</h2>
        <div className="tg rise">
          {interests.map((i, n) => (
            <Link key={i.id} className="tg-tile press" href={`/things/${i.id}`} style={{ ["--i" as string]: n }} data-ev="Things tap" data-ev-target={`Things: ${i.name}`}>
              <Photo photo={i.photo} label={i.name} tint={i.tint} ratio="4/5" priority={n < 2} />
              <span className="tg-t"><strong>{i.name}</strong><span>{i.count} · {i.line}</span></span>
            </Link>
          ))}
        </div>
        <h2 className="ios-h tg-h2">Go deeper</h2>
        <ul className="ios-group">
          {guides.map((g) => (
            <li key={g.href}>
              <Link prefetch={false} className="ios-row press" href={g.href} {...(g.ev ? { "data-ev": "Partner shown", "data-ev-target": g.ev } : {})}>
                <KindIcon k={g.k} size={40} v={g.v === "wine" ? undefined : g.v} wine={g.v === "wine"} />
                <span className="ios-row-t"><strong>{g.t}</strong><span>{g.s}</span></span>
                <i className="ios-chev" aria-hidden="true">›</i>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
