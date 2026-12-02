import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { BeachGroups, BeachListLinks } from "@/components/BeachList";
import { AREA_NAME, beachAreas, blueFlag, byArea } from "@/lib/beachLists";
import { BLUE_FLAG_CRITERIA } from "@/lib/beachNotes";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Blue Flag beaches in Cyprus 2026",
  description: `All ${blueFlag().length} Blue Flag beaches in the Republic of Cyprus for 2026, by area, with lifeguards and facilities from the official beach register.`,
  alternates: { canonical: "/beaches/blue-flag" },
  openGraph: ogMeta("/beaches/blue-flag"),
};

export default function BlueFlagBeaches() {
  const list = blueFlag();
  const areas = beachAreas().map((d) => ({ d, name: AREA_NAME[d] }));
  return (
    <>
      <AppHead title="Blue Flag beaches" sub={`${list.length} beaches · 2026`} crumbs={[["Home", "/"], ["Beaches", "/beaches"], ["Blue Flag", "/beaches/blue-flag"]]} />
      <div className="wrap bl-col">
        <BeachListLinks here="/beaches/blue-flag" areas={areas} />
        <p className="ios-lead">Every beach in the Republic of Cyprus with Blue Flag status for 2026. To fly the flag, a beach must meet strict standards, including &ldquo;excellent&rdquo; bathing water (<a href={BLUE_FLAG_CRITERIA} target="_blank" rel="noopener noreferrer">criteria</a>).</p>
        <BeachGroups groups={byArea(list)} />
        <p className="bl-note">Blue Flag status and facilities come from the official beach register and can change by season.</p>
      </div>
    </>
  );
}
