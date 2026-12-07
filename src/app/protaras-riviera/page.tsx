import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { getPlace, listingHref, placeHref } from "@/lib/data";
import { poisFor } from "@/lib/views";

export const metadata: Metadata = {
  title: "Protaras Riviera: the seven places, beaches and how to get around",
  description: "Protaras Riviera is the name Paralimni-Deryneia gives its coast and villages: Protaras, Kapparis, Pernera, Paralimni, Deryneia, Frenaros and Acheritou. Beaches, buses and what's on.",
  alternates: { canonical: "/protaras-riviera" },
  // a draft: kept out of search until it has been approved
  robots: { index: false },
};

const SOURCES: [string, string][] = [
  ["Politis: Protaras Riviera unveils new unified tourism branding (22 May 2026)", "https://en.politis.com.cy/news/1006998/protaras-riviera-development-unveils-new-unified-tourism-branding"],
  ["Sigmalive: Protaras Riviera gains new identity and vision (21 May 2026)", "https://en.sigmalive.com/?p=64672"],
  ["Land.cy: Protaras Riviera, a new identity for year-round experiences (16 June 2026)", "https://land.cy/article/protaras-riviera-a-new-identity-for-year-round-experiences"],
];
// the seven places the municipality names under the brand, coast first
const SEVEN: { n: string; d: string; href?: string; place?: string }[] = [
  { n: "Protaras", d: "The resort: Fig Tree Bay and the long sandy bays", href: "/destinations/protaras" },
  { n: "Pernera", d: "Small coves and a quieter seafront, north of Protaras" },
  { n: "Kapparis", d: "The northern end of the coast" },
  { n: "Paralimni", d: "The town, with the square, the churches and the bus station" },
  { n: "Deryneia", d: "A town on the edge of the buffer zone", place: "deryneia" },
  { n: "Frenaros", d: "A village in the red-soil farmland inland" },
  { n: "Acheritou", d: "A village inland, towards Larnaca" },
];

/** Protaras Riviera: the municipality's own name for its coast and villages, explained, with our live pieces for getting around it. */
export default function ProtarasRiviera() {
  // beaches on this municipality's coast: north of Cape Greco, on the east shore
  const beaches = poisFor("protaras", ["beach"]).filter((b) => b.ll && b.ll[1] >= 34.0 && b.ll[0] >= 34.985).sort((a, b) => b.ll![0] - a.ll![0]);
  const fig = getPlace("fig-tree-bay");
  return (
    <>
      <AppHead title="Protaras Riviera" sub="Seven places, one coast" crumbs={[["Home", "/"], ["Protaras Riviera"]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">Protaras Riviera is the name the Paralimni-Deryneia Municipality gave its coast and villages in May 2026. One name for seven places, and a reason to come in every season, not only in summer.</p>

        <section className="ios-sec" aria-labelledby="h-seven">
          <h2 id="h-seven" className="ios-h">The seven places</h2>
          <ul className="ios-group">
            {SEVEN.map((s) => {
              const pl = s.place ? getPlace(s.place) : undefined;
              const href = s.href ?? (pl ? placeHref(pl.slug) : undefined);
              const inner = <><span className="ios-row-t"><strong>{s.n}</strong><span>{s.d}</span></span>{href ? <span className="ios-chev" aria-hidden="true">›</span> : null}</>;
              return <li key={s.n}>{href ? <Link className="ios-row" href={href}>{inner}</Link> : <div className="ios-row">{inner}</div>}</li>;
            })}
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-get">
          <h2 id="h-get" className="ios-h">Getting around it</h2>
          <ul className="ios-group">
            <li><Link className="ios-row" href="/buses"><span className="ios-row-t"><strong>Next bus near you</strong><span>Official times, with live delays where buses report</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/pharmacies-on-duty/famagusta"><span className="ios-row-t"><strong>Pharmacies on duty tonight</strong><span>From the Ministry of Health rota</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/this-weekend"><span className="ios-row-t"><strong>On this weekend</strong><span>Events nearby</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/municipalities/paralimni-deryneia"><span className="ios-row-t"><strong>The municipality</strong><span>Who to call and what is being done for the area</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
          </ul>
        </section>

        {beaches.length ? (
          <section className="ios-sec" aria-labelledby="h-beaches">
            <h2 id="h-beaches" className="ios-h">Beaches</h2>
            <ul className="ios-group has-icons">
              {fig ? <li><Link className="ios-row" href={placeHref(fig.slug)}><KindIcon k="beach" size={40} /><span className="ios-row-t"><strong>{fig.name}</strong><span>The best known, in the middle of Protaras</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li> : null}
              {beaches.map((b) => (
                <li key={b.i}><Link prefetch={false} className="ios-row" href={listingHref(b.i)}><KindIcon k="beach" size={40} /><span className="ios-row-t"><strong>{b.n}</strong><span>{b.cat ?? "Beach"}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
              ))}
            </ul>
            <p className="ios-foot"><Link href="/beaches">Every beach in Cyprus</Link></p>
          </section>
        ) : null}

        <section className="ios-sec" aria-labelledby="h-year">
          <h2 id="h-year" className="ios-h">Beyond the beach</h2>
          <p className="ios-foot" style={{ fontSize: 16 }}>The municipality presents the area through its beaches, landscapes, heritage, food, sport, wellbeing and local makers. Start with <Link href="/destinations/protaras">our Protaras guide</Link>, the <Link href="/weather">weather by month</Link> and <Link href="/explore/events">what&apos;s on</Link>.</p>
        </section>

        <p className="ios-foot">Protaras Riviera is the municipality&apos;s brand, not ours. This page is written by We Love Cyprus. Sources: {SOURCES.map(([t, u], i) => <span key={u}>{i ? "; " : ""}<a href={u} target="_blank" rel="noopener noreferrer">{t}</a></span>)}. Checked 7 December 2026.</p>
      </div>
    </>
  );
}
