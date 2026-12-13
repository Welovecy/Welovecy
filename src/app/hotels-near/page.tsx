import { KindIcon } from "@/components/KindIcon";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { DEST_CENTRE } from "@/lib/centres";
import { ogMeta } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { DESTINATIONS } from "@/lib/data";
import { BEACH_HOTELS, NEAR_KM, WALK_KM, hotelsNearHref } from "@/lib/hotelsNear";
import { More } from "@/components/More";
import { PageHead } from "@/components/Bits";

export const metadata: Metadata = {
  title: "Hotels near the beach in Cyprus",
  description: "Find licensed hotels and apartments close to Cyprus's best-known beaches, from Nissi and Fig Tree Bay to Coral Bay and Finikoudes. Closest first, with walking times.",
  openGraph: ogMeta("/hotels-near"), alternates: { canonical: "/hotels-near" },
};

export default function HotelsNearIndex() {
  const groups = DESTINATIONS.map((d) => ({ d, list: BEACH_HOTELS.filter((b) => b.d === d.id) })).filter((g) => g.list.length);
  const FIRST = 4;
  const row = (b: (typeof BEACH_HOTELS)[number]) => {
    const close = b.hotels.filter((h) => h.d <= WALK_KM).length;
    return (
      <li key={b.slug}>
        <Link className="row" href={hotelsNearHref(b.slug)}>
          <KindIcon k="beach" size={44} />
          <span className="rowtxt"><strong>Hotels near {b.name}</strong><span>{[b.town, close ? `${close} a short walk away` : null, `${b.hotels.length} within ${NEAR_KM} km`].filter(Boolean).join(" · ")}</span></span>
        </Link>
      </li>
    );
  };
  return (
    <>
      <PageHead
        title="Hotels near the beach"
        lead={`Pick your beach and see every licensed hotel and apartment within ${NEAR_KM} km, with the ones under ${WALK_KM * 1000} m from the sand first.`}
        crumbs={[["Home", "/"], ["Where to stay", "/stay"], ["Hotels near the beach"]]}
      />
      <div className="near-col">
      <NearBar wrap />
      {groups.map(({ d, list }) => (
        <section key={d.id} className="wrap" aria-labelledby={`h-${d.id}`} data-near={DEST_CENTRE[d.id].join(",")}>
          <div className="sec-head"><h2 id={`h-${d.id}`}>{d.name}</h2><Link href={`/stay/${d.id}`}>All places to stay</Link></div>
          <ul className="rows" style={{ maxWidth: 760 }}>{list.slice(0, FIRST).map(row)}</ul>
          <More n={list.length - FIRST} what="more beaches"><ul className="rows" style={{ maxWidth: 760 }}>{list.slice(FIRST).map(row)}</ul></More>
        </section>
      ))}
      <NearBoot />
      </div>
    </>
  );
}
