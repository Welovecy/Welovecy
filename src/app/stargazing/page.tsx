import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { ThemeGroup } from "@/components/ThemeHub";
import { STARS_LIST } from "@/lib/data";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Stargazing in Cyprus: planetariums and observatories",
  description: "The Cyprus Planetarium near Nicosia, the Troodos Observatory under mountain skies, and the Kition Planetarium near Larnaca. Dome shows, guided stargazing and how to book.",
  alternates: { canonical: "/stargazing" },
  openGraph: ogMeta("/stargazing"),
};

export default function Stargazing() {
  return (
    <>
      <AppHead title="Stargazing" sub="Planetariums and observatories" crumbs={[["Home", "/"], ["Stargazing", "/stargazing"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">Clear skies most of the year, and dark ones up in the Troodos. Start under a dome, then look through a real telescope with someone who knows where to point it.</p>
        <ThemeGroup id="stars" title="Where to go" list={STARS_LIST} v="stars" foot="Observing evenings depend on the weather and sell out, so book ahead and check the day before." />
        <p className="ios-foot">From each venue&apos;s own website and Cyprus Mail, checked 3 December 2026. We don&apos;t list prices.</p>
      </div>
    </>
  );
}
