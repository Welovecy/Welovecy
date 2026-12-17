import { GreekHop, LangSwitch } from "@/components/LangSwitch";
import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { FlightBoard } from "@/components/FlightBoard";

export const metadata: Metadata = {
  title: "Flight status at Larnaca and Paphos: live arrivals, departures",
  description: "Live arrivals and departures at Larnaca and Paphos airports: delays, cancellations, gates and baggage belts where the airports publish them. Find your flight by number or city.",
  alternates: { canonical: "/flights" },
};

export default function Flights() {
  return (
    <>
      <AppHead title="Flights" sub="Larnaca and Paphos, live" crumbs={[["Home", "/"], ["Practical info", "/practical"], ["Flights", "/flights"]]} />
      <div className="wrap" style={{ marginTop: 8 }}><LangSwitch to="/el/flights" label="Ελληνικά" set="el" /><GreekHop to="/el/flights" /></div>
      <div className="wrap ios ios-col">
        <p className="ios-lead">Is it on time? Find your flight, or the one you&apos;re meeting, at either airport.</p>
        <FlightBoard />
        <section className="ios-sec" aria-labelledby="h-fl-next">
          <h2 id="h-fl-next" className="ios-h">Getting to and from the airport</h2>
          <ul className="ios-group">
            <li><Link prefetch={false} className="ios-row" href="/guides"><span className="ios-row-t"><strong>Airport guides</strong><span>Bus, taxi and transfer from each airport to your resort</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link prefetch={false} className="ios-row" href="/buses"><span className="ios-row-t"><strong>Airport buses</strong><span>Next departures and the stop nearest you</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
          </ul>
          <p className="ios-foot">Meeting someone? Allow time after landing for passports and bags before they walk out.</p>
        </section>
      </div>
    </>
  );
}
