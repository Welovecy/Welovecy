import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { BeachGroups, BeachListLinks } from "@/components/BeachList";
import { AREA_NAME, beachAreas, byArea, forFamilies } from "@/lib/beachLists";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Family beaches in Cyprus: lifeguards and sand",
  description: `${forFamilies().length} beaches in Cyprus with lifeguards in season and a sandy shore, by area, from the official beach register.`,
  alternates: { canonical: "/beaches/for-families" },
  openGraph: ogMeta("/beaches/for-families"),
};

export default function FamilyBeaches() {
  const list = forFamilies();
  const areas = beachAreas().map((d) => ({ d, name: AREA_NAME[d] }));
  return (
    <>
      <AppHead title="Beaches for families" sub={`${list.length} beaches with lifeguards and sand`} crumbs={[["Home", "/"], ["Beaches", "/beaches"], ["For families", "/beaches/for-families"]]} />
      <div className="wrap bl-col">
        <BeachListLinks here="/beaches/for-families" areas={areas} />
        <p className="ios-lead">The two things that matter most with little ones: lifeguards in season and a sandy shore. Every beach here has both, according to the official beach register.</p>
        <BeachGroups groups={byArea(list)} />
        <p className="bl-note">Lifeguards work in the summer season only. Facilities can change by season, so check on the day.</p>
      </div>
    </>
  );
}
