import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { LangSwitch } from "@/components/LangSwitch";
import { StopsNearEl } from "@/components/StopsNearEl";
import { tr } from "@/lib/el";

const T = (en: string) => tr("el", en);
export const metadata: Metadata = {
  title: "Λεωφορεία στην Κύπρο: πότε περνά το επόμενο από τη στάση σας;",
  description: "Οι επόμενες αναχωρήσεις από τη στάση σας, με τις επίσημες ώρες και τις καθυστερήσεις όπου τα λεωφορεία στέλνουν τη θέση τους.",
  alternates: { canonical: "/el/buses", languages: { en: "/buses", el: "/el/buses" } },
};

/** Buses in Greek: the stops near you and their next buses. The route list and journey planner stay on the English page for now. */
export default function BusesEl() {
  return (
    <div lang="el">
      <AppHead title={T("Buses")} sub={T("Next bus from your stop")} crumbs={[[T("Home"), "/el"], [T("Buses")]]} />
      <div className="wrap ios ios-col">
        <StopsNearEl />
        <p className="ios-foot"><Link href="/buses">{T("All routes and the journey planner (in English)")}</Link></p>
        <LangSwitch to="/buses" label="English" set="en" />
      </div>
    </div>
  );
}
