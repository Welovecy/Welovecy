import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { getPoi, listingHref } from "@/lib/data";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { DEST_CENTRE } from "@/lib/centres";
import { ogMeta } from "@/lib/og";
import { WS_AREAS, WS_CENTRES, WS_KITE, WS_TIPS, type WsCentre } from "@/lib/watersports";

export const metadata: Metadata = {
  title: "Water sports in Cyprus: licensed centres, beach by beach",
  description: "Jet skis, parasailing, wakeboarding, paddleboards and kitesurfing. The water sports centres on each beach in Protaras, Ayia Napa, Larnaca, Limassol, Paphos and Latchi, with who to call.",
  alternates: { canonical: "/water-sports" },
  openGraph: ogMeta("/water-sports"),
};

const tel = (p: string) => `tel:+357${p}`;
const pretty = (p: string) => `${p.slice(0, 2)} ${p.slice(2)}`;
const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");

function Centre({ c }: { c: WsCentre }) {
  const beach = c.beach ? getPoi(c.beach) : undefined;
  const sub = [c.at, c.acts?.length ? c.acts.slice(0, 3).join(", ").toLowerCase() : ""].filter(Boolean).join(" · ");
  return (
    <details className="wed-town ws-c" id={c.i}>
      <summary className="ios-row press">
        <KindIcon k="activity" size={40} v="waves" />
        <span className="ios-row-t"><strong>{c.n}</strong><span>{sub}</span></span>
        <span className="ios-chev" aria-hidden="true">›</span>
      </summary>
      <div className="wed-town-in ws-in">
        {c.acts?.length ? <ul className="ws-acts">{c.acts.map((a) => <li key={a} className="capsule">{a}</li>)}</ul> : <p className="ws-ask">Call and ask what&apos;s running today. It changes with the season and the sea.</p>}
        {c.note ? <p className="ws-note">{c.note}</p> : null}
        <div className="ws-btns">
          {c.ph ? <a className="btn btn-primary ws-call" href={tel(c.ph)}>Call {pretty(c.ph)}</a> : null}
          {c.web ? <a className="btn btn-ghost" href={c.web} target="_blank" rel="noopener noreferrer">{host(c.web)} ↗</a> : null}
        </div>
        {beach ? <Link prefetch={false} className="ws-link" href={listingHref(beach.i)}>About {beach.n}: buses, parking and what&apos;s around ›</Link> : null}
        {c.listing ? <Link prefetch={false} className="ws-link" href={listingHref(c.listing)}>Directions and what&apos;s around ›</Link> : null}
      </div>
    </details>
  );
}

export default function WaterSports() {
  return (
    <>
      <AppHead title="Water sports" sub="Licensed centres, beach by beach" crumbs={[["Home", "/"], ["Water sports", "/water-sports"]]} />
      <div className="wrap ios ios-col themep">
        <p className="ios-lead">Jet skis, parasailing, a banana boat for the kids, or your first go on a wakeboard. Find the centre on your beach and call ahead: what&apos;s running depends on the season and the sea.</p>
        <nav className="ws-jump" aria-label="Areas">
          {WS_AREAS.map((a) => <a key={a.id} className="capsule" href={`#h-${a.id}`}>{a.name.split(" and ")[0]}</a>)}
          <a className="capsule" href="#h-kite">Kite and windsurf</a>
        </nav>
        <NearBar />
        {WS_AREAS.map((a) => {
          const list = WS_CENTRES.filter((c) => c.area === a.id);
          return (
            <section key={a.id} className="ios-sec" aria-labelledby={`h-${a.id}`} data-near={(a.id === "latchi" ? [35.0415, 32.3933] : DEST_CENTRE[a.id as "paphos"]).join(",")}>
              <h2 id={`h-${a.id}`} className="ios-h">{a.name}</h2>
              <div className="wed-towns">{list.map((c) => <Centre key={c.i} c={c} />)}</div>
              <p className="ios-foot">{a.line}.</p>
            </section>
          );
        })}
        <section className="ios-sec" aria-labelledby="h-kite">
          <h2 id="h-kite" className="ios-h">Kite and windsurf schools</h2>
          <div className="wed-towns">{WS_KITE.map((c) => <Centre key={c.i} c={c} />)}</div>
          <p className="ios-foot">The Kiti and Mazotos coast south of Larnaca is where Cyprus kitesurfs, by Visit Cyprus&apos;s own guide.</p>
        </section>
        <section className="ios-sec" aria-labelledby="h-know">
          <h2 id="h-know" className="ios-h">Good to know</h2>
          <ul className="ios-group">
            {WS_TIPS.map((t) => <li key={t.t}><div className="ios-row"><span className="ios-row-t"><span className="ws-tip">{t.t}</span></span></div></li>)}
          </ul>
        </section>
        <p className="ios-foot">The beach centres are the members the Cyprus Water Sports Association lists for each area, with phone numbers as it publishes them. Activities are from each centre&apos;s own website where it has one. Checked 8 December 2026. We don&apos;t list prices, so ask when you call.</p>
        <details className="cats-srcbox">
          <summary>Sources</summary>
          <ul>
            {[...new Map([...WS_CENTRES, ...WS_KITE].flatMap((c) => c.srcs).concat(WS_TIPS.map((t) => t.src)).filter((s) => /cywatersports|visitcyprus|larnakaregion/.test(s.u)).map((s) => [s.u, s])).values()].map((s) => (
              <li key={s.u}><a href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></li>
            ))}
          </ul>
        </details>
        <NearBoot />
      </div>
    </>
  );
}
