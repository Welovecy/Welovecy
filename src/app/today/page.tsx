import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { DayPlanner } from "@/components/DayPlanner";
import { PlanTitle } from "@/components/PlanTitle";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "What shall we do today? A day in Cyprus, planned for you",
  description: "Tell us who's coming and how long you have. Get a real day from where you're staying: where to go, how long each drive is, what's free and what to check first.",
  alternates: { canonical: "/today" },
  openGraph: ogMeta("/today"),
};

export default function Today() {
  return (
    <>
      <AppHead title={<PlanTitle />} sub="Planned from where you are" crumbs={[["Home", "/"], ["Today", "/today"]]} />
      <div className="wrap ios ios-col">
        <DayPlanner />
      </div>
    </>
  );
}
