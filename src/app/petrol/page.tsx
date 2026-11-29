import { ogMeta } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Bits";
import { PetrolFinder, type Station } from "@/components/PetrolFinder";
import { DESTINATIONS, POIS } from "@/lib/data";
import { DEST_CENTRE } from "@/lib/centres";
import { FuelPrices } from "@/components/FuelPrices";
import { FUEL, dayText, fuelWeek } from "@/lib/fuel";

export const metadata: Metadata = { openGraph: ogMeta("/petrol"),
  title: "Fuel prices and petrol near you",
  description: "This week's fuel prices in Cyprus from the government observatory, how much the cheapest pump saves you, and the nearest petrol stations with driving time and 24-hour stations.",
  alternates: { canonical: "/petrol" },
};

export default function Petrol() {
  const stations: Station[] = POIS.filter((p) => p.k === "fuel" && p.ll).map((p) => ({ i: p.i, n: p.n, ll: p.ll!, brand: p.brand, h24: p.h24, tw: p.tw }));
  const areas = DESTINATIONS.map((d) => ({ id: d.id, label: d.name.split(" & ")[0].split(",")[0], ll: DEST_CENTRE[d.id] }));
  const week = fuelWeek();
  return (
    <>
      <PageHead title="Fuel prices and stations" lead={`What fuel cost last week, how much the cheapest pump saves you, and the nearest of ${stations.length} stations.`} crumbs={[["Home", "/"], ["Practical info", "/practical"], ["Fuel prices and stations"]]} />
      <div className="wrap pad-top">
        <FuelPrices week={week} dayLabel={dayText(week.date)} />
        <div className="fp-more">
          <p>{FUEL.areas.t}</p>
          <div className="fp-check">
            <p className="fp-check-h">Prices move every day</p>
            <p>These are last week&apos;s figures, so the pump may be a little different today. To see today&apos;s price at each station, use the government&apos;s fuel price observatory:</p>
            <ol>
              <li>Open the <a href={FUEL.check.u} target="_blank" rel="noopener noreferrer">fuel price observatory</a>.</li>
              <li>Sign in with CY Login. It&apos;s free to <a href={FUEL.check.register} target="_blank" rel="noopener noreferrer">register</a>.</li>
              <li>Look up today&apos;s prices for the stations near you.</li>
            </ol>
            <p className="small">We&apos;re working on showing station prices right here, next to the stations nearest you.</p>
          </div>
          <p className="tag">Prices: {week.src.map((s, i) => <span key={s.u}>{i ? " · " : ""}<a href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></span>)}. Areas: <a href={FUEL.areas.src.u} target="_blank" rel="noopener noreferrer">{FUEL.areas.src.t}</a>.</p>
        </div>
      </div>
      <section className="wrap pad-top" id="near" style={{ scrollMarginTop: 80 }}>
        <h2 style={{ fontSize: 28, marginBottom: 12 }}>Nearest stations</h2>
        <PetrolFinder stations={stations} areas={areas} />
        <p className="small" style={{ marginTop: 18 }}>Every station by area: {DESTINATIONS.map((d, i) => <span key={d.id}>{i ? " · " : ""}<Link href={`/essentials/${d.id}/fuel`}>{d.name}</Link></span>)}</p>
        <p className="small">Hiring a car? <Link href="/essentials/larnaca/carhire">Car hire offices by area</Link> · <Link href="/guides/driving-in-cyprus">Driving in Cyprus</Link></p>
        <p className="tag">Locations: OpenStreetMap contributors, retrieved 27 November 2026.</p>
      </section>
    </>
  );
}
