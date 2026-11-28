"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Dated } from "@/lib/winter";
import { openAphrodite } from "./Ask";

const day = (iso: string) => new Date(iso + "T12:00:00Z");
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => day(iso).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const cyToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Nicosia" });

/** Coming up in the next two weeks, worked out on the phone so the page never goes stale. */
export function ComingUp({ items, built }: { items: Dated[]; built: string }) {
  // Start from the day the page was built (so nothing jumps), then switch to the phone's own date.
  const [today, setToday] = useState<string>(built);
  const [all, setAll] = useState(false);
  useEffect(() => setToday(cyToday()), []);
  const list = useMemo(() => {
    const until = new Date(day(today).getTime() + 14 * 864e5).toISOString().slice(0, 10);
    return items.filter((x) => x.end >= today && x.start <= until);
  }, [items, today]);
  if (!list.length) return <p className="muted">Nothing dated in the next two weeks. See the Christmas villages below.</p>;
  const shown = all ? list : list.slice(0, 6);
  return (
    <>
      <ul className="wn-list">
        {shown.map((x) => {
          const on = x.start <= today;
          const inner = (
            <>
              <span className="wn-date" aria-hidden="true">
                {on && x.end > today ? <><b>Now</b><small>to {fmt(x.end, { day: "numeric", month: "short" })}</small></>
                  : <><b>{fmt(x.start, { day: "numeric" })}</b><small>{fmt(x.start, { month: "short" })}</small></>}
              </span>
              <span className="wn-t">
                <small className="wn-tag">{x.tag}</small>
                <b>{x.n}</b>
                <span>{[x.town, x.line].filter(Boolean).join(" · ")}</span>
              </span>
            </>
          );
          return (
            <li key={x.key}>
              {x.external ? <a className="wn-row" href={x.href} target="_blank" rel="noopener noreferrer" data-ev="Outbound">{inner}</a> : <Link className="wn-row" href={x.href}>{inner}</Link>}
            </li>
          );
        })}
      </ul>
      {list.length > 6 && !all ? <button type="button" className="btn btn-ghost wide" onClick={() => setAll(true)}>Show all {list.length}</button> : null}
    </>
  );
}

/** Rainy day: one area at a time. */
export function RainyDay({ areas }: { areas: { id: string; label: string; items: { key: string; n: string; sub: string; href: string; external: boolean }[] }[] }) {
  const [cur, setCur] = useState(areas[0]?.id);
  return (
    <>
      <div className="bus-areas" role="tablist" aria-label="Area">
        {areas.map((a) => <button key={a.id} type="button" role="tab" className="chip" aria-selected={a.id === cur} onClick={() => setCur(a.id)}>{a.label}</button>)}
      </div>
      {areas.map((a) => (
        <ul key={a.id} className="wn-list" role="tabpanel" hidden={a.id !== cur} aria-label={a.label}>
          {a.items.map((x) => (
            <li key={x.key}>
              {x.external ? <a className="wn-row" href={x.href} target="_blank" rel="noopener noreferrer" data-ev="Outbound"><span className="wn-t"><b>{x.n}</b><span>{x.sub}</span></span><span className="chev" aria-hidden="true">›</span></a>
                : <Link className="wn-row" href={x.href}><span className="wn-t"><b>{x.n}</b><span>{x.sub}</span></span><span className="chev" aria-hidden="true">›</span></Link>}
            </li>
          ))}
        </ul>
      ))}
    </>
  );
}

const QS = ["Which Christmas village this weekend?", "Something indoors for kids when it rains", "Is there snow on Troodos?"];
export function WinterAsk() {
  return (
    <div className="ask-about-qs">
      {QS.map((q) => <button key={q} type="button" onClick={() => openAphrodite(q)}>{q}<span aria-hidden="true">›</span></button>)}
    </div>
  );
}
