import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import raw from "../../../../data/municipalities.json";
import { AppHead } from "@/components/Bits";
import { PLACES, getDest, getPlace, placeHref } from "@/lib/data";
import { INDEX_PLACES, INDEX_POPULAR, foldName } from "@/lib/placeIndex";
import { getDistrict } from "@/lib/duty";

type Work = { t: string; d: string; when: string; src: number };
type Muni = { name: string; nameEl: string; short?: string; brand?: string; mayor: string; mayorTitle?: string; /** the municipality in the place index (official spelling), its area guide and its duty pharmacy district */ muni?: string; dest?: string; duty?: string; phone: string; website: string; formed: string; covers: { n: string; was: string; place?: string }[]; coast: string[]; works: Work[]; sources: { t: string; u: string }[]; checked: string };
const ALL = raw as Record<string, Muni>;
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(ALL).map((id) => ({ id })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const m = ALL[(await params).id];
  return m ? { title: m.name, description: `What ${m.name} covers, how to reach it, and what it is doing for the area, in one place.`, alternates: { canonical: `/municipalities/${(await params).id}` } } : {};
}

/** One page for a municipality: the places it covers, how to reach it, and what it is doing, each line with its source. */
export default async function Municipality({ params }: P) {
  const id = (await params).id;
  const m = ALL[id];
  if (!m) notFound();
  // the places it covers: written by hand where we say more about each, otherwise straight from the place index
  const fromIndex = m.muni ? INDEX_PLACES.filter((p) => p.m === m.muni).sort((a, b) => (a.t === "seat" ? -1 : b.t === "seat" ? 1 : a.n.localeCompare(b.n))) : [];
  const covers = m.covers.length ? m.covers.map((c) => ({ n: c.n, sub: c.was === "town" ? "Town" : "Village", place: c.place })) : fromIndex.map((p) => ({ n: p.n, sub: [p.el, p.t === "seat" ? "Town hall" : ""].filter(Boolean).join(" · "), place: PLACES.find((x) => foldName(x.name) === foldName(p.n))?.slug }));
  // names people use inside it, only where an official source confirms the link
  const codes = new Set(fromIndex.map((p) => p.c));
  const known = m.coast.length ? m.coast : INDEX_POPULAR.filter((x) => codes.has(x.in) && !x.unsure && ["resort", "quarter", "beach area"].includes(x.k)).map((x) => x.n);
  const list = (xs: string[]) => xs.join(", ").replace(/, ([^,]*)$/, " and $1");
  const dest = m.dest ? getDest(m.dest) : undefined, duty = m.duty ? getDistrict(m.duty) : undefined;
  return (
    <>
      <AppHead title={m.name} sub={m.nameEl} crumbs={[["Home", "/"], [m.name]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">{covers.length > 6 ? `${covers.slice(0, 5).map((c) => c.n).join(", ")} and ${covers.length - 5} more places` : list(covers.map((c) => c.n))}{m.coast.length ? `, with the coast at ${list(m.coast)}` : ""}. One municipality, one page: who to call, how to get around{m.works.length ? ", and what is being done for the area" : " and what it covers"}.</p>

        <section className="ios-sec" aria-labelledby="h-mayor">
          <h2 id="h-mayor" className="ios-h">The municipality</h2>
          <ul className="ios-group">
            <li><div className="ios-row"><span className="ios-row-t"><strong>{m.mayorTitle ?? "Mayor"}</strong><span>{m.mayor}</span></span></div></li>
            <li><a className="ios-row" href={`tel:+357${m.phone}`}><span className="ios-row-t"><strong>Town hall</strong><span>{m.phone.replace(/(\d{2})(\d{6})/, "$1 $2")}</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
            <li><a className="ios-row" href={m.website} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><strong>Official website</strong><span>{m.website.replace(/^https?:\/\/(www\.)?/, "")}</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
          </ul>
          <p className="ios-foot">{m.formed}</p>
        </section>

        <section className="ios-sec" aria-labelledby="h-covers">
          <h2 id="h-covers" className="ios-h">The places it looks after</h2>
          <ul className="ios-group">
            {covers.map((c) => {
              const pl = c.place ? getPlace(c.place) : undefined;
              const inner = <><span className="ios-row-t"><strong>{c.n}</strong>{c.sub ? <span>{c.sub}</span> : null}</span><span className="ios-chev" aria-hidden="true">›</span></>;
              return <li key={c.n}><Link className="ios-row" prefetch={false} href={pl ? placeHref(pl.slug) : `/search?q=${encodeURIComponent(c.n)}`}>{inner}</Link></li>;
            })}
            {known.length ? <li><Link className="ios-row" href={dest ? `/destinations/${dest.id}` : "/destinations"}><span className="ios-row-t"><strong>{known.join(", ")}</strong><span>{m.coast.length ? `The coast${m.brand ? `, promoted as ${m.brand}` : ""}` : "Names you will hear inside it"}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li> : null}
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-daily">
          <h2 id="h-daily" className="ios-h">For every day</h2>
          <ul className="ios-group">
            <li><Link className="ios-row" href="/buses"><span className="ios-row-t"><strong>Next bus from your stop</strong><span>Official times, with live delays where buses report</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            {duty ? <li><Link className="ios-row" href={`/pharmacies-on-duty/${duty.id}`}><span className="ios-row-t"><strong>Pharmacies on duty tonight</strong><span>From the Ministry of Health rota</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li> : null}
            <li><Link className="ios-row" href="/today"><span className="ios-row-t"><strong>What shall we do today?</strong><span>A day planned from where you are, by car or by bus</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/this-weekend"><span className="ios-row-t"><strong>On this weekend</strong><span>Events nearby</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            {dest ? <li><Link className="ios-row" href={`/destinations/${dest.id}`}><span className="ios-row-t"><strong>{dest.name} guide</strong><span>Beaches, places to see, where to eat and stay</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li> : null}
          </ul>
        </section>

        {m.works.length ? (
          <section className="ios-sec" aria-labelledby="h-works">
            <h2 id="h-works" className="ios-h">What the municipality is doing</h2>
            <ul className="ios-group">
              {m.works.map((w) => (
                <li key={w.t}><a className="ios-row" href={m.sources[w.src].u} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><strong>{w.t}</strong><span>{w.d} {w.when}.</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
              ))}
            </ul>
            <p className="ios-foot">Each line opens the report it comes from. We add to this list as the municipality announces its work.</p>
          </section>
        ) : null}

        <p className="ios-foot">Sources: {m.sources.map((s, i) => <span key={s.u}>{i ? "; " : ""}<a href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></span>)}. Checked {m.checked}. Names and numbers change, so confirm with the municipality before relying on them. This page is written by We Love Cyprus, not by the municipality.</p>
      </div>
    </>
  );
}
