import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DESTINATIONS } from "@/lib/data";
import { areaName, goingHref, goingPages, venuesIn } from "@/lib/going";
import type { DestId } from "@/lib/types";
import { PageHead } from "@/components/Bits";

type P = { params: Promise<{ area: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return DESTINATIONS.filter((d) => goingPages(d.id).length).map((d) => ({ area: d.id })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { area } = await params;
  if (!goingPages(area as DestId).length) return {};
  const n = areaName(area as DestId);
  return {
    title: `Where to eat and drink in ${n}`,
    description: `Restaurants, tavernas, cafés, bars and clubs in ${n}, by cuisine and type. Every licensed place, sorted by distance from where you're staying.`,
    openGraph: ogMeta(goingHref(area)), alternates: { canonical: goingHref(area) },
  };
}

export default async function GoingArea({ params }: P) {
  const { area } = await params;
  const d = area as DestId;
  const pages = goingPages(d);
  if (!pages.length) notFound();
  const n = areaName(d);
  const types = pages.filter((p) => p.kind === "type");
  const eat = types.filter((p) => ["restaurants", "tavernas", "cafes"].includes(p.slug));
  const out = types.filter((p) => !["restaurants", "tavernas", "cafes"].includes(p.slug));
  const cuisines = pages.filter((p) => p.kind === "cuisine").sort((a, b) => b.list.length - a.list.length);
  const group = (id: string, title: string, list: typeof pages) => list.length ? (
    <div className="ios-sec" key={id}>
      <h2 id={`h-${id}`} className="ios-h">{title}</h2>
      <ul className="ios-group">
        {list.map((p) => <li key={p.slug}><Link prefetch={false} className="ios-row press" href={goingHref(d, p.slug)}><span className="ios-row-t"><strong>{p.short}</strong></span><span className="eat-n">{p.list.length}</span><i className="ios-chev" aria-hidden="true">›</i></Link></li>)}
      </ul>
    </div>
  ) : null;
  return (
    <>
      <PageHead
        title={`Eat and drink in ${n}`}
        lead={`${venuesIn(d).length} licensed places from the official register. Pick a cuisine or a kind of place.`}
        crumbs={[["Home", "/"], ["Eat and drink", "/eat-drink"], [n]]}
      >
        <div className="chips chips-row" role="navigation" aria-label="Area">
          <Link className="chip stay-chip" href="/eat-drink"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ marginRight: 6 }}><path d="M21 3 3 10.5l7.5 3L13.5 21z" /></svg>Near me</Link>
          {DESTINATIONS.filter((x) => goingPages(x.id).length).sort((a, b) => Number(b.id === d) - Number(a.id === d)).map((x) => <Link key={x.id} className="chip stay-chip" href={goingHref(x.id)} aria-current={x.id === d ? "page" : undefined}>{areaName(x.id)}</Link>)}
        </div>
      </PageHead>
      <section className="wrap pad-top eat eat-area">
        {group("cuisine", "By cuisine", cuisines)}
        {group("eat", "Restaurants and cafés", eat)}
        {group("out", "Going out", out)}
      </section>
      <section className="wrap">
        <p className="tag" style={{ maxWidth: 760 }}>
          From the Deputy Ministry of Tourism&apos;s register of licensed restaurants and bars.
        </p>
      </section>
    </>
  );
}
