import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { ThemeGroup } from "@/components/ThemeHub";
import { BOATS_LIST } from "@/lib/data";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { DEST_CENTRE } from "@/lib/centres";
import { ogMeta } from "@/lib/og";
import { ACTIVE, PARTNER_LABEL, partnerHref } from "@/lib/partners";

export const metadata: Metadata = {
  title: "Boat trips in Cyprus: cruises from every harbour",
  description: "Blue Lagoon cruises from Latchi, glass-bottom boats in Paphos, private catamarans in Limassol, the Zenobia wreck from Larnaca and sunset cruises from Protaras and Ayia Napa. From each operator's own page.",
  alternates: { canonical: "/boat-trips" },
  openGraph: ogMeta("/boat-trips"),
};

// Harbours west to east, each with a line on what it's known for.
const HARBOURS: [string, string][] = [
  ["Latchi", "Out to the Akamas coast and the Blue Lagoon"],
  ["Paphos", "Glass-bottom boats, BBQ cruises and fireworks nights"],
  ["Limassol", "Private yachts and catamarans from the marinas"],
  ["Larnaca", "The Zenobia wreck, fishing and sunset sails"],
  ["Protaras", "Cape Greco's caves and the Blue Lagoon"],
];

export default function BoatTrips() {
  const partner = ACTIVE.find((p) => p.services.includes("boat_trip"));
  return (
    <>
      <AppHead title="Boat trips" sub="Cruises from every harbour" crumbs={[["Home", "/"], ["Boat trips", "/boat-trips"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">The best of Cyprus is often from the water: sea caves, turtles, a swim in a bay you can&apos;t reach by road. Most boats sail from spring to autumn, so book ahead.</p>
        <NearBar by="harbour" />
        {HARBOURS.map(([h, line]) => (
          <ThemeGroup key={h} id={h.toLowerCase()} title={h} list={BOATS_LIST.filter((r) => r.harbour === h)} v="boats" foot={line} near={BOATS_LIST.find((r) => r.harbour === h)?.ll} />
        ))}
        {partner ? (
          <section className="ios-sec" aria-labelledby="h-napa" data-near={DEST_CENTRE.ayianapa.join(",")}>
            <h2 id="h-napa" className="ios-h">Ayia Napa</h2>
            <ul className="ios-group has-icons">
              <li>
                <Link prefetch={false} className="ios-row" href={partnerHref(partner.id)}>
                  <KindIcon k="activity" size={40} v="boats" />
                  <span className="ios-row-t"><strong>{partner.name}</strong><span>{PARTNER_LABEL} · Pirate cruise, Blue Lagoon, sunset, fishing</span></span>
                  <span className="ios-chev" aria-hidden="true">›</span>
                </Link>
              </li>
            </ul>
            <p className="ios-foot">From Ayia Napa harbour along the coast to Cape Greco and Konnos Bay.</p>
          </section>
        ) : null}
        <p className="ios-foot">From each operator&apos;s own website, checked 3 December 2026. Times change with the season and the weather, so confirm when you book. We don&apos;t list prices.</p>
        <NearBoot />
      </div>
    </>
  );
}
