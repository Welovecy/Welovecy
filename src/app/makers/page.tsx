import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { MAKERS_LIST, getPlace, listingHref, placeHref } from "@/lib/data";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Made in the village: Cyprus makers",
  description: "Halloumi makers, potters, lace makers, beekeepers and icon painters in the villages of Larnaka, and pottery and food workshops around Paphos and Nicosia. Who to call and when they're open.",
  alternates: { canonical: "/makers" },
  openGraph: ogMeta("/makers"),
};

// Villages in the order you'd drive them from Larnaca: the hill villages, then the lower ones.
const ORDER = ["Lefkara", "Kato Drys", "Vavla", "Kornos", "Agioi Vavatsinias", "Melini", "Choirokoitia", "Skarinou", "Agios Theodoros (Larnaca)", "Maroni", "Athienou",
  "Larnaca", "Pera Orinis", "Lemba", "Tala", "Sarama"];

export default function Makers() {
  const by = new Map<string, typeof MAKERS_LIST>();
  for (const r of MAKERS_LIST) { const t = r.tw ?? ""; by.set(t, [...(by.get(t) ?? []), r]); }
  const villages = [...by.keys()].sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99);
  return (
    <>
      <AppHead title="Made in the village" sub="Makers and hands-on workshops" crumbs={[["Home", "/"], ["Made in the village", "/makers"]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">Halloumi made by hand, red clay pots, Lefkara lace, honey and icons. These are the people still doing it, in the villages where it&apos;s always been done. Most work by request, so call before you drive up.</p>
        <NearBar by="village" />
        {villages.map((v) => {
          const list = by.get(v)!;
          const pl = list[0].place ? getPlace(list[0].place) : undefined;
          return (
            <section key={v} className="ios-sec mk-vill" aria-labelledby={`h-${list[0].i}`} data-near={(list.find((r) => r.ll)?.ll ?? []).join(",") || undefined}>
              <h2 id={`h-${list[0].i}`} className="ios-h">{v}</h2>
              <ul className="ios-group has-icons">
                {list.map((r) => (
                  <li key={r.i}>
                    <Link prefetch={false} className="ios-row" href={listingHref(r.i)}>
                      <KindIcon k="activity" size={40} maker />
                      <span className="ios-row-t"><strong>{r.n}</strong><span>{r.cat}{r.offers?.length ? ` · ${r.offers.length} things to do` : ""}</span></span>
                      <span className="ios-chev" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {pl ? <p className="ios-foot"><Link href={placeHref(pl.slug)}>About {pl.name}</Link></p> : null}
            </section>
          );
        })}
        <p className="ios-foot">The Larnaka villages are from the Larnaka Tourism Board&apos;s list of traditional local experiences, checked 3 December 2026, with hours and phone numbers as the board publishes them. Larnaca town, Pera Orinis, Lemba, Tala and Sarama are from each maker&apos;s own website, checked 7 December 2026. We don&apos;t list prices, so ask when you book.</p>
        <NearBoot />
      </div>
    </>
  );
}
