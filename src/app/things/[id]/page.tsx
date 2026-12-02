import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { notFound } from "next/navigation";
import { INTERESTS, PLACES, POIS, getInterest, photoFor, placeForPoi } from "@/lib/data";
import { ListRow } from "@/components/ListRow";
import { placeRow, poiRow } from "@/lib/views";
import { PageHead } from "@/components/Bits";
import { PlaceCard } from "@/components/Cards";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return INTERESTS.map((i) => ({ id: i.id })); }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = getInterest((await params).id);
  return i ? { title: `${i.name} in Cyprus`, description: i.line, openGraph: ogMeta("/things") } : {};
}

export default async function Interest({ params }: P) {
  const it = getInterest((await params).id);
  if (!it) notFound();
  const list = PLACES.filter((p) => p.interests.includes(it.id));
  // records we already hold for this interest: family days out, and walks and nature trails (with length and grade)
  const kind = it.id === "family" ? "family" : it.id === "nature" ? "nature" : "";
  const extra = kind ? POIS.filter((r) => r.k === kind && !placeForPoi(r.i)).sort((a, b) => a.n.localeCompare(b.n)) : [];
  return (
    <>
      <PageHead title={it.name} lead={`${it.line}.`} crumbs={[["Home", "/"], ["Things to do", "/things"], [it.name]]} />
      <section className="wrap pad-top">
        {list.length ? (
          <>
            <div className="grid">{list.filter((p) => photoFor(`place-${p.slug}`)).map((p) => <PlaceCard key={p.slug} p={p} />)}</div>
            <ul className="rows" style={{ marginTop: 20 }}>{list.filter((p) => !photoFor(`place-${p.slug}`)).map((p) => <ListRow key={p.slug} {...placeRow(p)} save />)}</ul>
            {extra.length ? (
              <>
                <h2 className="dsec-h" style={{ marginTop: 32 }}>{kind === "family" ? "More family days out" : "Walks and nature trails"}</h2>
                <ul className="rows">{extra.map((r) => <ListRow key={r.i} {...poiRow(r)} save />)}</ul>
              </>
            ) : null}
          </>
        )
          : <div className="empty"><h2 style={{ fontSize: 24 }}>Nothing here yet.</h2><p className="muted">{it.name} places arrive as each area guide is published.</p></div>}
        <p className="muted small" style={{ marginTop: 24 }}>More places join as each area guide is written.</p>
      </section>
    </>
  );
}
