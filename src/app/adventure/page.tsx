import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { ThemeGroup, byArea } from "@/components/ThemeHub";
import { ADVENTURE_LIST } from "@/lib/data";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Adventure parks in Cyprus: rope parks and ziplines",
  description: "Rope parks in the pines, ziplines over a forest valley and a Troodos park for climbing, archery and e-bikes. Ages, opening times and how to book, from each park's own page.",
  alternates: { canonical: "/adventure" },
  openGraph: ogMeta("/adventure"),
};

export default function Adventure() {
  return (
    <>
      <AppHead title="Adventure parks" sub="Ropes, ziplines and climbing" crumbs={[["Home", "/"], ["Adventure parks", "/adventure"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">Rope courses in the pines, ziplines over a forest valley, and a mountain park for climbing and archery. Most take children from 3 or 4. Book ahead, and wear trainers.</p>
        {byArea(ADVENTURE_LIST).map((g) => <ThemeGroup key={g.id} id={g.id} title={g.name} list={g.list} v="adventure" />)}
        <p className="ios-foot">From each park&apos;s own website, checked 3 December 2026. Ages, hours and what&apos;s open change with the season and the weather, so check when you book.</p>
      </div>
    </>
  );
}
