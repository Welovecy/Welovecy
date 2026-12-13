import type { Metadata } from "next";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { DEST_CENTRE } from "@/lib/centres";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { DESTINATIONS, POIS } from "@/lib/data";
import { PageHead } from "@/components/Bits";
import { ESS_KINDS } from "./kinds";
import { KindIcon } from "@/components/KindIcon";

export const metadata: Metadata = {
  openGraph: ogMeta("/essentials"), title: "Pharmacies, hospitals and supermarkets in Cyprus", description: "Pharmacies, hospitals, clinics and supermarkets across the Republic of Cyprus, area by area." };

export default function Essentials() {
  return (
    <>
      <PageHead title="Essentials" lead="Every pharmacy in the official register, hospitals and clinics, and supermarkets, area by area." crumbs={[["Home", "/"], ["Essentials"]]} />
      <section className="wrap pad-top">
        <div className="duty-banner" style={{ marginBottom: 20 }}>
          <span>Need a pharmacy late at night?</span>
          <Link className="btn btn-primary" href="/pharmacies-on-duty">See tonight&apos;s duty pharmacies</Link>
        </div>
        <div className="ess-areas">
          <NearBar />
          {DESTINATIONS.map((d) => (
            <section key={d.id} className="ios-sec" aria-labelledby={`h-${d.id}`} data-near={DEST_CENTRE[d.id].join(",")}>
              <h2 id={`h-${d.id}`} className="ios-h">{d.name}</h2>
              <ul className="ios-group has-icons">
                {ESS_KINDS.map(([k, name]) => {
                  const n = POIS.filter((r) => r.d === d.id && r.k === k && r.src !== "osm").length;
                  return (
                    <li key={k}>
                      <Link className="ios-row" href={`/essentials/${d.id}/${k}`} prefetch={false}>
                        <KindIcon k={k} size={32} />
                        <span className="ios-row-t"><strong>{name}</strong></span>
                        <span className="ess-n">{n}</span>
                        <span className="ios-chev" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <NearBoot />
        </div>
        <p className="tag" style={{ marginTop: 20 }}>In an emergency call 112 or 199.</p>
      </section>
    </>
  );
}
