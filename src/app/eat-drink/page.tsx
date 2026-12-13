import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { DESTINATIONS } from "@/lib/data";
import { areaName, goingHref, goingPages, venuesIn } from "@/lib/going";
import { PageHead } from "@/components/Bits";
import { EatAreas, type EatArea } from "@/components/EatAreas";

export const metadata: Metadata = {
  title: "Where to eat and drink in Cyprus",
  description: "Restaurants, tavernas, cafés, bars and clubs across Cyprus, by area, cuisine and type. Every licensed place, sorted by distance.",
  openGraph: ogMeta("/eat-drink"), alternates: { canonical: "/eat-drink" },
};

export default function GoingIndex() {
  const areas: EatArea[] = DESTINATIONS.filter((d) => goingPages(d.id).length).map((d) => {
    const pages = goingPages(d.id), all = venuesIn(d.id);
    const row = (p: (typeof pages)[number]) => ({ t: p.short, href: goingHref(d.id, p.slug), n: p.list.length });
    return {
      id: d.id, name: areaName(d.id), total: all.length, href: goingHref(d.id), winter: all.filter((b) => b.winter?.open).length,
      cuisines: pages.filter((p) => p.kind === "cuisine").sort((a, b) => b.list.length - a.list.length).slice(0, 8).map(row),
      out: pages.filter((p) => p.kind === "type").sort((a, b) => b.list.length - a.list.length).map(row),
    };
  });
  const total = areas.reduce((s, a) => s + a.total, 0);
  const m = new Date().getUTCMonth();
  return (
    <>
      <PageHead title="Eat and drink" lead={`${total.toLocaleString("en-GB")} restaurants, tavernas, cafés and bars from the official registers. Pick your area, then a cuisine or a night out. We show opening hours only where the place has confirmed them.`} crumbs={[["Home", "/"], ["Eat and drink"]]} />
      <section className="wrap pad-top eat">
        <EatAreas areas={areas} winterNow={m >= 10 || m <= 2} />
      </section>
    </>
  );
}
