import { areaShort } from "@/lib/seo";
import { ogMeta } from "@/lib/og";
import { fit } from "@/lib/fit";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DESTINATIONS, getDest } from "@/lib/data";
import { PageHead } from "@/components/Bits";
import { ListRow } from "@/components/ListRow";
import { FoldRow, More } from "@/components/More";
import { StayPanel } from "@/components/StayPanel";
import { bizRow, staysBySea, staysIn } from "@/lib/views";
import { fmtD } from "@/lib/geo";
import { BEACH_HOTELS, hotelsNearHref } from "@/lib/hotelsNear";

type P = { params: Promise<{ area: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return DESTINATIONS.map((d) => ({ area: d.id })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = getDest((await params).area);
  return d ? { title: fit(`Where to stay in ${areaShort(d.id)}: hotels and apartments`), description: `Licensed hotels and apartments in ${d.name}, ranked by distance to the sea where mapped.`, openGraph: ogMeta(`/stay/${d.id}`) } : {};
}

export default async function StayArea({ params }: P) {
  const d = getDest((await params).area);
  if (!d) notFound();
  const mapped = staysBySea(d.id);
  const ids = new Set(mapped.map((m) => m.b.i));
  const byBeach = BEACH_HOTELS.filter((b) => b.d === d.id);
  const rest = staysIn(d.id).filter((b) => !ids.has(b.i)).sort((a, b) => a.n.localeCompare(b.n));
  const FIRST = 12; // one good screen and a half; the rest opens in place
  const seaRow = (o: (typeof mapped)[number]) => <ListRow key={o.b.i} {...bizRow(o.b, o.beach ? `${fmtD(o.d)} to ${o.beach.n}` : undefined)} save />;
  return (
    <>
      <PageHead title={`Where to stay in ${d.name}`} lead={`${staysIn(d.id).length} licensed hotels and apartments from the official tourism register, closest to the sea first.`} crumbs={[["Home", "/"], ["Where to stay", "/stay"], [d.name]]}>
        <div className="chips chips-row" role="navigation" aria-label="Area">
          {[d, ...DESTINATIONS.filter((x) => x.id !== d.id)].map((x) => <Link key={x.id} className="chip stay-chip" href={`/stay/${x.id}`} aria-current={x.id === d.id ? "page" : undefined}>{x.name}</Link>)}
        </div>
      </PageHead>
      <section className="wrap" style={{ paddingTop: 24 }}>
        <div className="split">
          <div className="near-group">
            {mapped.length ? (
              <>
                <h2 style={{ fontSize: 26 }}>Closest to the sea</h2>
                <ul className="rows">{mapped.slice(0, FIRST).map(seaRow)}</ul>
                <More n={mapped.length - FIRST} what="more by the sea"><ul className="rows">{mapped.slice(FIRST).map(seaRow)}</ul></More>
              </>
            ) : null}
            {rest.length && !mapped.length ? (
              <>
                <h2 style={{ fontSize: 26 }}>Places to stay</h2>
                <ul className="rows">{rest.slice(0, FIRST).map((b) => <ListRow key={b.i} {...bizRow(b)} save />)}</ul>
                <More n={rest.length - FIRST}><ul className="rows">{rest.slice(FIRST).map((b) => <ListRow key={b.i} {...bizRow(b)} save />)}</ul></More>
              </>
            ) : null}
            <div className="dfolds">
              {byBeach.length ? (
                <FoldRow title="Choose by beach" sub={`${byBeach.length} beaches with places to stay close by`}>
                  <div className="chips">{byBeach.map((b) => <Link key={b.slug} className="chip" href={hotelsNearHref(b.slug)}>{b.name}</Link>)}</div>
                </FoldRow>
              ) : null}
              {rest.length && mapped.length ? (
                <FoldRow title="Not on the map yet" sub={`${rest.length} more licensed places, A to Z`}>
                  <p className="tag">We&apos;re adding exact locations. Until then, directions search the address.</p>
                  <ul className="rows">{rest.map((b) => <ListRow key={b.i} {...bizRow(b)} save />)}</ul>
                </FoldRow>
              ) : null}
            </div>
          </div>
          <StayPanel dest={d.id} destName={d.name} />
        </div>
      </section>
    </>
  );
}
