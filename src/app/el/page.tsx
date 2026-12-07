import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { LangSwitch } from "@/components/LangSwitch";
import { tr } from "@/lib/el";

const T = (en: string) => tr("el", en);
export const metadata: Metadata = {
  title: "We Love Cyprus στα ελληνικά: λεωφορεία, φαρμακεία, καύσιμα και πτήσεις",
  description: "Το επόμενο λεωφορείο από τη στάση σας, τα διημερεύοντα φαρμακεία, οι τιμές καυσίμων και οι πτήσεις σε Λάρνακα και Πάφο, στα ελληνικά.",
  alternates: { canonical: "/el", languages: { en: "/", el: "/el" } },
};
const ROWS: [string, string, string, "bus" | "pharmacy" | "fuel" | "info"][] = [
  ["Buses", "Next bus from your stop", "/el/buses", "bus"],
  ["Pharmacies on duty", "Who is on duty tonight", "/el/pharmacies-on-duty/famagusta", "pharmacy"],
  ["Fuel", "This week's prices", "/el/petrol", "fuel"],
  ["Flights", "Arrivals and departures, live", "/el/flights", "info"],
];

/** The Greek front door: the everyday pages we have in Greek so far. */
export default function HomeEl() {
  return (
    <div lang="el">
      <AppHead title="We Love Cyprus" sub={T("Cyprus, every day")} crumbs={[[T("Home")]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">{T("What you need today, in Greek. More pages are on the way.")}</p>
        <ul className="ios-group has-icons">
          {ROWS.map(([t, d, href, k]) => (
            <li key={href}><Link className="ios-row" href={href}><KindIcon k={k} size={40} /><span className="ios-row-t"><strong>{T(t)}</strong><span>{T(d)}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
          ))}
        </ul>
        <p className="ios-foot"><Link href="/">{T("The full guide in English")}</Link></p>
        <LangSwitch to="/" label="English" set="en" />
      </div>
    </div>
  );
}
