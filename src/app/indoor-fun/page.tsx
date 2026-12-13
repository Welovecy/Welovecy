import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { ThemeGroup, byArea } from "@/components/ThemeHub";
import { INDOOR_FUN_LIST } from "@/lib/data";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { DEST_CENTRE } from "@/lib/centres";
import type { DestId } from "@/lib/types";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Indoor fun for kids in Cyprus: play centres, bowling, trampolines",
  description: "Soft play, bowling, trampoline parks, escape rooms and an illusions museum, for a rainy day or an afternoon that's too hot for the beach. Hours and phones from Visit Cyprus and each venue.",
  alternates: { canonical: "/indoor-fun" },
  openGraph: ogMeta("/indoor-fun"),
};

export default function IndoorFun() {
  return (
    <>
      <AppHead title="Indoor fun" sub="For rainy days and hot afternoons" crumbs={[["Home", "/"], ["Indoor fun", "/indoor-fun"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">Rain in January, 38°C in August. Either way, here&apos;s where the children can run, bounce and bowl with a roof over their heads.</p>
        <NearBar />
        {byArea(INDOOR_FUN_LIST).map((g) => <ThemeGroup key={g.id} id={g.id} title={g.name} list={[...g.list].sort((a, b) => a.n.localeCompare(b.n))} v="family" near={DEST_CENTRE[g.id as DestId]} />)}
        <NearBoot />
        <p className="ios-foot">From Visit Cyprus&apos;s family activities list, the Larnaka Tourism Board and each venue&apos;s own page, checked 3 December 2026. Hours change in school holidays, so call before you go. We don&apos;t list prices.</p>
      </div>
    </>
  );
}
