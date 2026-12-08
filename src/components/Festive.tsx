"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { FESTIVE, FESTIVE_HREF, cyDate, liveByArea, liveOffers, seasonOver, whenOf, type FestiveHotel, type FestiveOffer } from "@/lib/festive";

const ev = (how: string) => { try { track("Festive", { how }); } catch {} };
/**
 * The day in Cyprus, read on the phone, so an offer leaves a page built days ago the moment it is over.
 * It starts from the day the page was built (`built`), so the first paint matches the page as served.
 */
function useToday(built: string) {
  const [d, setD] = useState<string>(built);
  useEffect(() => { setD(cyDate()); const t = window.setInterval(() => setD(cyDate()), 5 * 60_000); return () => window.clearInterval(t); }, []);
  return d;
}
const tel = (p: string) => `tel:+357${p}`;
const telText = (p: string) => p.replace(/(\d{2})(\d{6})/, "$1 $2");

function Offers({ list }: { list: FestiveOffer[] }) {
  return (
    <ul className="fx-offers">
      {list.map((o) => (
        <li key={`${o.on}${o.t}`}>
          <time>{whenOf(o)}</time>
          <div>
            <b>{o.t}</b>
            {o.time || o.note ? <span>{[o.time, o.note].filter(Boolean).join(" · ")}</span> : null}
            {o.price ? <span className="fx-price">{o.price}</span> : o.k === "family" ? null : <span className="fx-price">Ask the hotel for the price</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
function Links({ h, where }: { h: FestiveHotel; where: string }) {
  return (
    <p className="fx-links">
      {h.links.map((l) => <a key={l.u} href={l.u} target="_blank" rel="noopener noreferrer" onClick={() => ev(`${where}: brochure`)}>{l.t}</a>)}
      {h.phone ? <a href={tel(h.phone)} data-ev="Call" onClick={() => ev(`${where}: call`)}>Call {telText(h.phone)}</a> : null}
    </p>
  );
}

/** The full guide, inside the Island Update: hotels by area, each a closed row that opens to its offers. */
export function FestiveGuide({ built }: { built: string }) {
  const today = useToday(built);
  if (seasonOver(today)) return <div className="notice" role="status"><strong>This festive season has ended</strong><p>The offers and booking links have been taken down. We&apos;ll be back with next winter&apos;s when the hotels publish them.</p></div>;
  const groups = liveByArea(today);
  return (
    <div className="fx">
      {groups.map((g) => (
        <section key={g.area} aria-label={g.area}>
          <h2 className="fx-area">{g.area}</h2>
          {g.hotels.map((h) => { const list = liveOffers(h, today); return (
            <details key={h.id} className="fx-hotel" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) ev(`guide: open ${h.name}`); }}>
              <summary><span><b>{h.name}</b><small>{h.town} · {list.length} {list.length === 1 ? "thing" : "things"} on</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
              <Offers list={list} />
              {h.note ? <p className="fx-note">{h.note}</p> : null}
              <Links h={h} where="guide" />
              <p className="fx-links"><Link href={`/listing/${h.id}`}>{h.name} on We Love Cyprus <span aria-hidden="true">›</span></Link></p>
            </details>
          ); })}
        </section>
      ))}
      <p className="fx-foot">Check availability with the hotel: these are the prices on each hotel&apos;s own brochure, read on {new Date(FESTIVE.checked + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}. Ask about children&apos;s ages and whether visitors who aren&apos;t staying can book. This is not advertising: it is the list of hotels on the <a href={FESTIVE.source.u} target="_blank" rel="noopener noreferrer">Cyprus Hotel Association&apos;s festive page</a>, and no hotel paid to be here.</p>
    </div>
  );
}

/** One closed row on a hotel's own page. Gone when that hotel has nothing left. */
export function FestiveRow({ id, built }: { id: string; built: string }) {
  const today = useToday(built);
  const h = FESTIVE.hotels.find((x) => x.id === id);
  const list = h ? liveOffers(h, today) : [];
  if (!h || !list.length) return null;
  return (
    <details className="fx-hotel fx-row" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) ev(`listing: open ${h.name}`); }}>
      <summary><span><b>Christmas and New Year here</b><small>{list.length} {list.length === 1 ? "thing" : "things"} on, from the hotel&apos;s brochure</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <Offers list={list} />
      {h.note ? <p className="fx-note">{h.note}</p> : null}
      <Links h={h} where="listing" />
      <p className="fx-links"><Link href={FESTIVE_HREF}>All hotel offers for Christmas and New Year <span aria-hidden="true">›</span></Link></p>
      <p className="fx-note">Check availability with the hotel.</p>
    </details>
  );
}
