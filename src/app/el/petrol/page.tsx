import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { LangSwitch } from "@/components/LangSwitch";
import { tr } from "@/lib/el";
import { FUEL, FUEL_NAME, fuelWeek, type FuelKey } from "@/lib/fuel";

const T = (en: string) => tr("el", en);
export const metadata: Metadata = {
  title: "Τιμές καυσίμων στην Κύπρο αυτή την εβδομάδα",
  description: "Μέση, φθηνότερη και ακριβότερη τιμή για αμόλυβδη 95, πετρέλαιο κίνησης και πετρέλαιο θέρμανσης, από την Υπηρεσία Προστασίας Καταναλωτή.",
  alternates: { canonical: "/el/petrol", languages: { en: "/petrol", el: "/el/petrol" } },
};
const price = (n: number) => `€${n.toFixed(3).replace(".", ",")}`;

/** This week's island-wide fuel figures in Greek, from the same record as the English page. */
export default function PetrolEl() {
  const w = fuelWeek();
  const day = new Date(w.date + "T12:00:00Z").toLocaleDateString("el-GR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div lang="el">
      <AppHead title={T("Fuel")} sub={T("Fuel prices this week")} crumbs={[[T("Home"), "/el"], [T("Fuel")]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">{T("Island-wide figures from the Consumer Protection Service.")} {T("Prices on")} {day}, {T("per litre")}.</p>
        <ul className="ios-group">
          {(Object.keys(w.fuels) as FuelKey[]).map((k) => (
            <li key={k}><div className="ios-row"><span className="ios-row-t"><strong>{T(FUEL_NAME[k])}</strong><span>{T("Cheapest")} {price(w.fuels[k].min)} · {T("Dearest")} {price(w.fuels[k].max)}</span></span><span style={{ textAlign: "right" }}><strong style={{ fontSize: 20 }}>{price(w.fuels[k].avg)}</strong><br /><small className="muted">{T("Average")}</small></span></div></li>
          ))}
        </ul>
        <ul className="ios-group">
          <li><a className="ios-row" href={FUEL.check.u} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><strong>{T("Prices by station (official site)")}</strong></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
          <li><Link className="ios-row" href="/petrol"><span className="ios-row-t"><strong>{T("Petrol stations near me (in English)")}</strong></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
        </ul>
        <p className="ios-foot">{w.src.map((x, i) => <span key={x.u}>{i ? "; " : ""}<a href={x.u} target="_blank" rel="noopener noreferrer">{x.t}</a></span>)}</p>
        <LangSwitch to="/petrol" label="English" set="en" />
      </div>
    </div>
  );
}
