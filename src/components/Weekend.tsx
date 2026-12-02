"use client";
import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { openAphrodite } from "./Ask";
import { SlidePill } from "./SlidePill";
import type { WkItem } from "@/lib/weekend";

type D = "all" | "famagusta" | "larnaca" | "limassol" | "paphos" | "nicosia";
const AREAS: [D, string][] = [["all", "Everywhere"], ["famagusta", "Ayia Napa & Protaras"], ["larnaca", "Larnaca"], ["limassol", "Limassol"], ["paphos", "Paphos"], ["nicosia", "Nicosia"]];
const day = (iso: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const short = (iso: string) => day(iso, { weekday: "short" });

function Row({ x, multi }: { x: WkItem; multi?: boolean }) {
  const sub = [x.town, x.line, multi && x.days.length > 1 ? x.days.map(short).join(", ") : ""].filter(Boolean).join(" · ");
  const inner = (
    <>
      <span className="ios-row-t"><span className="capsule wk-cap">{x.tag}</span><strong>{x.n}</strong><span>{sub}</span></span>
      <span className="ios-chev" aria-hidden="true">{x.external ? "↗" : "›"}</span>
    </>
  );
  return <li id={x.key}>{x.external ? <a className="ios-row" href={x.href} target="_blank" rel="noopener noreferrer">{inner}</a> : <Link prefetch={false} className="ios-row" href={x.href}>{inner}</Link>}</li>;
}

/** This weekend, like a day picker in an app: one day at a time, an area filter, and a share sheet. */
export function WeekendView({ days, items, runs, post }: { days: string[]; items: WkItem[]; runs: WkItem[]; post: string }) {
  const [area, setArea] = useState<D>("all");
  const first = days.find((d) => items.some((x) => x.days[0] === d)) ?? days[0] ?? "open";
  const [tab, setTab] = useState<string>(first);
  const [copied, setCopied] = useState(false);
  const pick = (x: WkItem) => area === "all" || x.district === area || x.district === "all";
  const list = tab === "open" ? runs.filter(pick) : items.filter((x) => pick(x) && x.days.includes(tab));
  const copy = async () => {
    try { track("Weekend post copy"); } catch {}
    try { await navigator.clipboard.writeText(post); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  };
  return (
    <div className="ios wk2">
      <div className="seg t-pills wk2-seg" role="tablist" aria-label="Day">
        {days.map((d) => <button key={d} type="button" role="tab" aria-selected={tab === d} onClick={() => setTab(d)}>{short(d)}</button>)}
        {runs.length ? <button type="button" role="tab" aria-selected={tab === "open"} onClick={() => setTab("open")}>Open all</button> : null}
        <SlidePill k={tab} />
      </div>
      <div className="chips wk2-areas" role="group" aria-label="Area">
        {AREAS.map(([k, l]) => <button key={k} type="button" className="chip press" aria-pressed={area === k} onClick={() => { setArea(k); try { track("Weekend area", { area: k }); } catch {} }}>{l}</button>)}
      </div>
      <section className="ios-sec" aria-live="polite">
        <h2 className="ios-h">{tab === "open" ? "Open over the weekend" : day(tab)}</h2>
        {list.length ? <ul className="ios-group">{list.map((x) => <Row key={x.key} x={x} multi={tab !== "open"} />)}</ul>
          : <div className="ios-card"><p className="ios-lead">Nothing dated here for this area on {tab === "open" ? "the weekend" : day(tab, { weekday: "long" })} yet. Try another day or Everywhere.</p></div>}
        {tab === "open" ? <p className="ios-foot">Christmas villages and markets that run for weeks. Opening days differ, so check the link before you drive up.</p> : null}
      </section>
      <section className="ios-sec">
        <h2 className="ios-h">Share</h2>
        <ul className="ios-group has-icons">
          <li><button type="button" className="ios-row" onClick={copy}><span className="wk2-ico" aria-hidden="true">⧉</span><span className="ios-row-t"><strong>{copied ? "Copied" : "Copy as a post"}</strong><span>Ready for the Facebook group or WhatsApp</span></span></button></li>
          <li><button type="button" className="ios-row" onClick={() => openAphrodite("Plan my weekend")}><span className="wk2-ico aph" aria-hidden="true">✦</span><span className="ios-row-t"><strong>Plan my weekend</strong><span>Ask Aphrodite to fit it around where you&apos;re staying</span></span><span className="ios-chev" aria-hidden="true">›</span></button></li>
        </ul>
      </section>
    </div>
  );
}
