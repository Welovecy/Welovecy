import type { Metadata } from "next";
import Link from "next/link";
import { tripPlan, tripStops } from "@/lib/trip";
import { ogMeta } from "@/lib/og";
import { KindIcon } from "@/components/KindIcon";
import { TripSaveAll } from "@/components/TripClient";

// A shared "Our trip" link: built from the link on each visit, never stored
export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ p?: string }> };

export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  const p = (await searchParams).p ?? "";
  const n = tripStops(p).length;
  return {
    title: n ? `A trip in Cyprus · ${n} ${n === 1 ? "place" : "places"}` : "A trip in Cyprus",
    description: "A list of places in Cyprus, shared from We Love Cyprus.",
    robots: { index: false, follow: true },
    openGraph: ogMeta(`/trip?p=${p}`),
  };
}

export default async function TripPage({ searchParams }: P) {
  const p = (await searchParams).p ?? "";
  const stops = tripStops(p);
  const plan = tripPlan(stops);
  return (
    <div className="app-page trip">
      <div className="wrap app-head">
        <p className="app-sub">Shared with you</p>
        <h1 className="app-title">A trip in Cyprus</h1>
        <p className="muted">{stops.length ? `${stops.length} ${stops.length === 1 ? "place" : "places"}, grouped by area, nearest next. Drive times are estimates.` : "This trip link is empty or out of date."}</p>
      </div>
      <div className="wrap trip-body">
        {plan.map((a) => (
          <section key={a.name} className="trip-area" aria-label={a.name}>
            <h2 className="trip-h">{a.name}</h2>
            <ol className="trip-list">
              {a.stops.map((s) => (
                <li key={s.href}>
                  {s.leg ? <p className="trip-leg">About {s.leg.min} min drive (estimate)</p> : null}
                  <Link prefetch={false} className="trip-stop" href={s.href}>
                    {s.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.img} alt="" width={64} height={64} loading="lazy" decoding="async" />
                    ) : <KindIcon k={s.kind} size={48} />}
                    <span className="rowtxt"><strong>{s.n}</strong><span>{s.sub}</span></span>
                    <span className="chev" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {stops.length ? <TripSaveAll items={stops.map((s) => ({ key: s.href, n: s.n, href: s.href, sub: s.sub }))} /> : null}
        <p className="muted small trip-foot">Made with <Link href="/saved">Saved</Link> on We Love Cyprus: tap the heart on any place, then send your list as a trip.</p>
      </div>
    </div>
  );
}
