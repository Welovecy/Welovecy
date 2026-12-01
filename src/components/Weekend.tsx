"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import { openAphrodite } from "./Ask";
import type { WkItem } from "@/lib/weekend";

type D = "all" | "famagusta" | "larnaca" | "limassol" | "paphos" | "nicosia";
const AREAS: [D, string][] = [["all", "Everywhere"], ["famagusta", "Ayia Napa & Protaras"], ["larnaca", "Larnaca"], ["limassol", "Limassol"], ["paphos", "Paphos"], ["nicosia", "Nicosia"]];
const day = (iso: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const short = (iso: string) => day(iso, { weekday: "short" });

function Row({ x, multi }: { x: WkItem; multi?: boolean }) {
  const sub = [x.town, x.line, multi && x.days.length > 1 ? x.days.map(short).join(", ") : ""].filter(Boolean).join(" · ");
  const inner = (
    <>
      <span className="wk-tag">{x.tag}</span>
      <span className="rowtxt"><strong>{x.n}</strong><span>{sub}</span></span>
      <span className="chev" aria-hidden="true">{x.external ? "↗" : "›"}</span>
    </>
  );
  return <li>{x.external ? <a className="row" href={x.href} target="_blank" rel="noopener noreferrer">{inner}</a> : <Link prefetch={false} className="row" href={x.href}>{inner}</Link>}</li>;
}

export function WeekendView({ days, items, runs, post }: { days: string[]; items: WkItem[]; runs: WkItem[]; post: string }) {
  const [area, setArea] = useState<D>("all");
  const [copied, setCopied] = useState(false);
  const pick = (x: WkItem) => area === "all" || x.district === area || x.district === "all";
  const byDay = useMemo(() => days.map((d) => ({ d, list: items.filter((x) => pick(x) && x.days[0] === d) })), [days, items, area]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = runs.filter(pick);
  const total = byDay.reduce((n, g) => n + g.list.length, 0);
  const copy = async () => {
    try { track("Weekend post copy"); } catch {}
    try { await navigator.clipboard.writeText(post); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  };
  return (
    <div className="wk">
      <div className="chips wk-areas" role="group" aria-label="Area">
        {AREAS.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={area === k} onClick={() => { setArea(k); try { track("Weekend area", { area: k }); } catch {} }}>{l}</button>)}
      </div>
      {byDay.map(({ d, list }) => list.length ? (
        <section key={d} className="wk-day" aria-labelledby={`wk-${d}`}>
          <h2 id={`wk-${d}`} className="wk-h">{day(d)}</h2>
          <ul className="rows">{list.map((x) => <Row key={x.key} x={x} multi />)}</ul>
        </section>
      ) : null)}
      {!total ? <p className="muted">Nothing dated for this area this weekend yet. The places below are open over the weekend.</p> : null}
      {open.length ? (
        <section className="wk-day" aria-labelledby="wk-open">
          <h2 id="wk-open" className="wk-h">Open over the weekend</h2>
          <p className="muted small">Christmas villages and markets that run for weeks. Opening days differ, so check the link before you drive up.</p>
          <ul className="rows">{open.map((x) => <Row key={x.key} x={x} />)}</ul>
        </section>
      ) : null}
      <div className="wk-acts">
        <button type="button" className="btn btn-primary" onClick={() => openAphrodite("Plan my weekend")}>Plan my weekend with Aphrodite</button>
        <button type="button" className="btn btn-ghost" onClick={copy}>{copied ? "Copied" : "Copy as a post"}</button>
      </div>
    </div>
  );
}
