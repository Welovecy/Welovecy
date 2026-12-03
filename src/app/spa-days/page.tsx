import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { ThemeGroup } from "@/components/ThemeHub";
import { WELLNESS_LIST } from "@/lib/data";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Spa days and hotel day passes in Cyprus",
  description: "A hammam in old Nicosia, sulphur springs in the Troodos, day spas and hotel day passes by the sea in Limassol and Paphos. What's included and how to book, from each spa's own page.",
  alternates: { canonical: "/spa-days" },
  openGraph: ogMeta("/spa-days"),
};

export default function SpaDays() {
  const springs = WELLNESS_LIST.filter((r) => ["Hammam", "Spa", "Spa and retreat", "Yoga retreat"].includes(r.cat ?? ""));
  const spas = WELLNESS_LIST.filter((r) => r.cat === "Hotel spa" || r.cat === "Day spa");
  const passes = WELLNESS_LIST.filter((r) => r.cat === "Hotel day pass");
  return (
    <>
      <AppHead title="Spa days" sub="Spas, springs and day passes" crumbs={[["Home", "/"], ["Spa days", "/spa-days"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">Not staying at a resort? You can still have its pools and spa for the day. Or go older: a hammam in old Nicosia, and mountain springs the Troodos villages have used for centuries.</p>
        <ThemeGroup id="springs" title="Hammams and springs" list={springs} v="wellness" />
        <ThemeGroup id="spas" title="Spa days" list={spas} v="wellness" foot="Treatments with time in the spa, and often lunch or afternoon tea." />
        <ThemeGroup id="passes" title="Hotel day passes" list={passes} v="wellness" foot="Pools, beach and gym for the day. Book a week ahead in summer; some hotels stop day passes on summer weekends." />
        <p className="ios-foot">From each spa&apos;s own website, checked 3 December 2026. We don&apos;t list prices: they change by season, so check when you book.</p>
      </div>
    </>
  );
}
