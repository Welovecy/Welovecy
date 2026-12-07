import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { FlightBoard } from "@/components/FlightBoard";
import { LangSwitch } from "@/components/LangSwitch";
import { tr } from "@/lib/el";

const T = (en: string) => tr("el", en);
export const metadata: Metadata = {
  title: "Πτήσεις Λάρνακας και Πάφου: αφίξεις και αναχωρήσεις τώρα",
  description: "Αφίξεις και αναχωρήσεις σε πραγματικό χρόνο στα αεροδρόμια Λάρνακας και Πάφου: καθυστερήσεις, ακυρώσεις, έξοδοι και ιμάντες αποσκευών. Βρείτε την πτήση σας με αριθμό ή πόλη.",
  alternates: { canonical: "/el/flights", languages: { en: "/flights", el: "/el/flights" } },
};

export default function FlightsEl() {
  return (
    <div lang="el">
      <AppHead title={T("Flights")} sub={T("Larnaca and Paphos, live")} crumbs={[[T("Home"), "/el"], [T("Flights")]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">{T("Is it on time? Find your flight, or the one you're meeting, at either airport.")}</p>
        <FlightBoard lang="el" />
        <LangSwitch to="/flights" label="English" set="en" />
      </div>
    </div>
  );
}
