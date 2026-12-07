import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import raw from "../../../../data/municipalities.json";
import { AppHead } from "@/components/Bits";
import { getPlace, placeHref } from "@/lib/data";

type Work = { t: string; d: string; when: string; src: number };
type Muni = { name: string; nameEl: string; brand?: string; mayor: string; phone: string; website: string; formed: string; covers: { n: string; was: string; place?: string }[]; coast: string[]; works: Work[]; sources: { t: string; u: string }[]; checked: string };
const ALL = raw as Record<string, Muni>;
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(ALL).map((id) => ({ id })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const m = ALL[(await params).id];
  // a draft for the municipality to check: kept out of search until it has
  return m ? { title: m.name, description: `What ${m.name} covers, how to reach it, and what it is doing for the area, in one place.`, robots: { index: false } } : {};
}

/** One page for a municipality: the places it covers, how to reach it, and what it is doing, each line with its source. */
export default async function Municipality({ params }: P) {
  const id = (await params).id;
  const m = ALL[id];
  if (!m) notFound();
  return (
    <>
      <AppHead title={m.name} sub={m.nameEl} crumbs={[["Home", "/"], [m.name]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">{m.covers.map((c) => c.n).join(", ").replace(/, ([^,]*)$/, " and $1")}, with the coast at {m.coast.join(", ").replace(/, ([^,]*)$/, " and $1")}. One municipality, one page: who to call, how to get around, and what is being done for the area.</p>

        <section className="ios-sec" aria-labelledby="h-mayor">
          <h2 id="h-mayor" className="ios-h">The municipality</h2>
          <ul className="ios-group">
            <li><div className="ios-row"><span className="ios-row-t"><strong>Mayor</strong><span>{m.mayor}</span></span></div></li>
            <li><a className="ios-row" href={`tel:+357${m.phone}`}><span className="ios-row-t"><strong>Town hall</strong><span>{m.phone.replace(/(\d{2})(\d{6})/, "$1 $2")}</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
            <li><a className="ios-row" href={m.website} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><strong>Official website</strong><span>{m.website.replace(/^https?:\/\/(www\.)?/, "")}</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
          </ul>
          <p className="ios-foot">{m.formed}</p>
        </section>

        <section className="ios-sec" aria-labelledby="h-covers">
          <h2 id="h-covers" className="ios-h">The places it looks after</h2>
          <ul className="ios-group">
            {m.covers.map((c) => {
              const pl = c.place ? getPlace(c.place) : undefined;
              const inner = <><span className="ios-row-t"><strong>{c.n}</strong><span>{c.was === "town" ? "Town" : "Village"}</span></span>{pl ? <span className="ios-chev" aria-hidden="true">›</span> : null}</>;
              return <li key={c.n}>{pl ? <Link className="ios-row" href={placeHref(pl.slug)}>{inner}</Link> : <div className="ios-row">{inner}</div>}</li>;
            })}
            <li><Link className="ios-row" href="/destinations/protaras"><span className="ios-row-t"><strong>{m.coast.join(", ")}</strong><span>The coast{m.brand ? `, promoted as ${m.brand}` : ""}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-daily">
          <h2 id="h-daily" className="ios-h">For every day</h2>
          <ul className="ios-group">
            <li><Link className="ios-row" href="/buses"><span className="ios-row-t"><strong>Next bus from your stop</strong><span>Official times, with live delays where buses report</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/pharmacies-on-duty/famagusta"><span className="ios-row-t"><strong>Pharmacies on duty tonight</strong><span>From the Ministry of Health rota</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/this-weekend"><span className="ios-row-t"><strong>On this weekend</strong><span>Events nearby</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-works">
          <h2 id="h-works" className="ios-h">What the municipality is doing</h2>
          <ul className="ios-group">
            {m.works.map((w) => (
              <li key={w.t}><a className="ios-row" href={m.sources[w.src].u} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><strong>{w.t}</strong><span>{w.d} {w.when}.</span></span><span className="ios-chev" aria-hidden="true">›</span></a></li>
            ))}
          </ul>
          <p className="ios-foot">Each line opens the report it comes from. We add to this list as the municipality announces its work.</p>
        </section>

        <p className="ios-foot">Sources: {m.sources.map((s, i) => <span key={s.u}>{i ? "; " : ""}<a href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></span>)}. Checked {m.checked}. This page is written by We Love Cyprus, not by the municipality.</p>
      </div>
    </>
  );
}
