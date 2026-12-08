"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { WhereSearch, SearchIcon, RECENT, type Recent } from "./WhereSearch";
import { KindIcon } from "./KindIcon";
import { openAphrodite } from "./Ask";
import type { AroundKind } from "@/lib/types";
import { setBase, useBase } from "@/lib/store";

const NEARBY: [AroundKind, string, string][] = [
  ["beach", "Beaches", "/beaches"], ["eat", "Eat & drink", "/eat-drink"], ["sight", "Must-see", "/must-see"], ["pharmacy", "Pharmacies", "/pharmacies-on-duty"],
  ["market", "Shops", "/essentials"], ["bus", "Buses", "/buses"], ["fuel", "Petrol", "/petrol"], ["stay", "Hotels", "/stay"],
];
const ASK = ["Quiet beach near Protaras", "Where to eat tonight", "Plan a rainy day"];
/** Typed for you: each one is answered on the spot from our own data, without the AI. */
const INSTANT = ["Plan my day", "Next bus", "Pharmacy tonight", "Fuel this week", "On this weekend"];

export function SearchHome() {
  const [recent, setRecent] = useState<Recent[]>([]);
  const [initial, setInitial] = useState<string | undefined>();
  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(RECENT) || "[]")); } catch {} }, []);
  // a search in the link (/search?q=…) opens with it typed in
  useEffect(() => { try { const v = new URLSearchParams(location.search).get("q"); if (v) setInitial(v.slice(0, 80)); } catch {} }, []);
  const clear = () => { try { localStorage.removeItem(RECENT); } catch {} setRecent([]); };
  const base = useBase();
  const idle = (
    <div className="shome">
      {/* "Around you" lives here now: the same box finds a place, and this card opens what is near where you are staying */}
      <section className="around-card" aria-labelledby="h-around">
        <p className="app-sub">{base ? "Where you're staying" : "Around you"}</p>
        <h2 id="h-around" className="sheet-h" style={{ marginTop: 0 }}>{base ? base.n : "Where are you staying?"}</h2>
        <div className="sheet-acts">
          {base ? (
            <>
              <Link className="btn btn-primary" href={base.around}>See what&apos;s around</Link>
              <button className="btn btn-ghost" type="button" onClick={() => setBase(null)}>Change</button>
            </>
          ) : (
            <>
              <Link className="btn btn-primary" href="/around">Find my hotel</Link>
              <Link className="btn btn-ghost" href="/around#h-where">Start from a town</Link>
            </>
          )}
        </div>
      </section>
      <section aria-labelledby="h-instant">
        <h2 id="h-instant" className="sheet-h">Answered on the spot</h2>
        <div className="chips">
          {INSTANT.map((x) => <button key={x} type="button" className="chip" onClick={() => setInitial(x)}>{x}</button>)}
        </div>
      </section>
      <section aria-labelledby="h-nearby">
        <h2 id="h-nearby" className="sheet-h">Find nearby</h2>
        <div className="nearby-grid">
          {NEARBY.map(([k, label, href]) => (
            <Link key={href} href={href} className="nearby"><KindIcon k={k} size={54} /><span>{label}</span></Link>
          ))}
        </div>
      </section>
      <section className="ask-card" aria-labelledby="h-ask">
        <p id="h-ask" className="ask-card-h">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/aphrodite-96.webp" alt="" width={30} height={30} />
          Or just ask Aphrodite
        </p>
        <div className="chips">
          {ASK.map((q) => <button key={q} type="button" className="chip" onClick={() => openAphrodite(q)}>{q}</button>)}
        </div>
      </section>
      {recent.length ? (
        <section aria-labelledby="h-recent">
          <div className="dsec-row"><h2 id="h-recent" className="sheet-h">Recent</h2><button type="button" className="linkbtn" onClick={clear}>Clear</button></div>
          <ul className="rows rows-flat">
            {recent.map((r) => (
              <li key={r.h}><Link className="row" href={r.h}><SearchIcon t={r.t} /><span className="rowtxt"><strong>{r.n}</strong><span>{r.s}</span></span></Link></li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
  return <WhereSearch autoFocus answers placeholder="Search, or ask: bus, pharmacy, fuel" label="Search places, beaches, hotels, restaurants and bars, or ask a question" hint="Understands local spellings: Larnaka, Lefkosia, Lemesos, Pafos, Agia Napa." idle={idle} initial={initial} onAsk={(v) => openAphrodite(v)} />;
}
