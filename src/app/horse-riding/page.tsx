import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { ThemeGroup, byArea } from "@/components/ThemeHub";
import { RIDING_LIST } from "@/lib/data";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Horse riding in Cyprus: stables, lessons and trail rides",
  description: "Riding stables around Paphos and in the Nicosia hills: lessons for beginners, trail rides to the Sea Caves and through the hills, and pony rides for children. From each stable's own page.",
  alternates: { canonical: "/horse-riding" },
  openGraph: ogMeta("/horse-riding"),
};

export default function Riding() {
  return (
    <>
      <AppHead title="Horse riding" sub="Lessons, trail rides and ponies" crumbs={[["Home", "/"], ["Horse riding", "/horse-riding"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">Lessons for first-timers, trail rides through the hills or down to the sea, and pony rides for the little ones. Every stable here takes bookings, so call or message a day or two ahead.</p>
        {byArea(RIDING_LIST).map((g) => <ThemeGroup key={g.id} id={g.id} title={g.name} list={g.list} v="riding" />)}
        <p className="ios-foot">From each stable&apos;s own website, checked 3 December 2026. Tell them each rider&apos;s height, weight and experience when you book. We don&apos;t list prices.</p>
      </div>
    </>
  );
}
