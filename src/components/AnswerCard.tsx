"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { track } from "@vercel/analytics";
import { BusesNearMe } from "./BusesNearMe";
import { PlanCard } from "./PlanCard";
import { openAphrodite } from "./Ask";
import { useBase } from "@/lib/store";
import { BUS_TOWNS, districtOf, type Answers, type Intent } from "@/lib/answers";
import { FESTIVE_HREF, cyDate, liveByArea, seasonOver } from "@/lib/festive";
import { AIRPORTS, findFlights, stateText, type AirportId, type Board, type Flight } from "@/lib/flights";

let answersP: Promise<Answers> | null = null;
const loadAnswers = () => (answersP ??= fetch("/answers.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).catch((e) => { answersP = null; throw e; }));
function useAnswers(): Answers | null | "off" {
  const [a, setA] = useState<Answers | null | "off">(null);
  useEffect(() => { let live = true; loadAnswers().then((x) => { if (live) setA(x); }).catch(() => { if (live) setA("off"); }); return () => { live = false; }; }, []);
  return a;
}

const DISTRICT_TABS: [string, string][] = [["famagusta", "Ayia Napa & Protaras"], ["larnaca", "Larnaca"], ["limassol", "Limassol"], ["paphos", "Paphos"], ["nicosia", "Nicosia"]];
const KEY = "wlc-district";
const pretty = (p: string) => p.replace(/(\d{2})(\d{6})/, "$1 $2");
const day = (iso: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });

function Shell({ title, eyebrow, q, children }: { title: string; eyebrow: string; q: string; children: ReactNode }) {
  return (
    <section className="ans" aria-label={title}>
      <p className="ans-eye">{eyebrow}</p>
      <h2 className="ans-h">{title}</h2>
      {children}
      <button type="button" className="ans-ask" onClick={() => openAphrodite(q)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/aphrodite-96.webp" alt="" width={22} height={22} />
        Not what you meant? Ask Aphrodite
      </button>
    </section>
  );
}
const Ghost = () => <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>;
const Off = () => <p className="ans-note">This answer isn&apos;t loading right now. Check your connection and try again.</p>;

function Pharmacy({ q }: { q: string }) {
  const base = useBase();
  const a = useAnswers();
  const [d, setD] = useState<string | null>(null);
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    setD(districtOf(base?.area, base?.ll) ?? saved ?? "famagusta");
  }, [base]);
  const pick = (id: string) => { setD(id); try { localStorage.setItem(KEY, id); } catch {} };
  const cur = a && a !== "off" && d ? a.duty[d] : undefined;
  return (
    <Shell title="Pharmacies open tonight" eyebrow={a && a !== "off" ? `On duty ${a.dayText}` : "On duty tonight"} q={q}>
      <div className="ans-tabs" role="tablist" aria-label="District">
        {DISTRICT_TABS.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={d === id} className={`ans-tab${d === id ? " is-on" : ""}`} onClick={() => pick(id)}>{label}</button>)}
      </div>
      {a === "off" ? <Off /> : !a || !d ? <Ghost /> : !cur ? <p className="ans-note">The rota for today isn&apos;t published for this district yet.</p> : (
        <>
          <ul className="ans-rows">
            {cur.list.slice(0, 4).map((x, n) => (
              <li key={n}>
                <span className="ans-row-t"><strong>{x.town}</strong><span lang="el">{x.addr}</span></span>
                {x.ph ? <a className="btn btn-primary ans-call" href={`tel:+357${x.ph}`}>Call {pretty(x.ph)}</a> : null}
              </li>
            ))}
          </ul>
          <p className="ans-note">Duty hours today: {a.hours}. After closing time, call the duty pharmacy if you need an urgent prescription. In an emergency, call 112 or 199.</p>
          <Link className="ans-more" href={`/pharmacies-on-duty/${d}`}>{cur.list.length > 4 ? `All ${cur.list.length} on duty, with directions` : "Directions and the days ahead"} ›</Link>
        </>
      )}
    </Shell>
  );
}

function Fuel({ q }: { q: string }) {
  const a = useAnswers();
  const f = a && a !== "off" ? a.fuel : null;
  const move = (now: number, prev?: number) => (prev === undefined || Math.abs(now - prev) < 0.0005 ? "no change" : `${now > prev ? "up" : "down"} ${(Math.abs(now - prev) * 100).toFixed(1)}c on the week before`);
  return (
    <Shell title="Fuel prices" eyebrow={f ? `Island average, week of ${day(f.date, { day: "numeric", month: "long" })}` : "Island average"} q={q}>
      {a === "off" ? <Off /> : !a ? <Ghost /> : !f ? <p className="ans-note">This week&apos;s figures aren&apos;t in yet.</p> : (
        <>
          <div className="ans-nums">
            <div><span>Unleaded 95</span><strong>€{f.u95.toFixed(3)}</strong><em>{move(f.u95, f.u95Prev)}</em></div>
            <div><span>Diesel</span><strong>€{f.diesel.toFixed(3)}</strong><em>{move(f.diesel, f.dieselPrev)}</em></div>
          </div>
          <p className="ans-note">Per litre, the newest weekly figures from the Consumer Protection Service. Your station can be cheaper or dearer.</p>
          <Link className="ans-more" href="/petrol">Nearest petrol stations, and the cheapest and dearest ›</Link>
        </>
      )}
    </Shell>
  );
}

function Weekend({ q }: { q: string }) {
  const a = useAnswers();
  const w = a && a !== "off" ? a.weekend : null;
  return (
    <Shell title="On this weekend" eyebrow={w ? `${day(w.from, { weekday: "short", day: "numeric", month: "short" })} to ${day(w.to, { weekday: "short", day: "numeric", month: "short" })}` : "Friday to Sunday"} q={q}>
      {a === "off" ? <Off /> : !a || !w ? <Ghost /> : !w.list.length ? <p className="ans-note">Nothing confirmed for this weekend yet.</p> : (
        <ul className="ans-rows">
          {w.list.map((e) => (
            <li key={e.id}><Link className="ans-row-t" href={`/explore/events#${e.id}`}><strong>{e.name}</strong><span>{e.town} · {e.when}</span></Link></li>
          ))}
        </ul>
      )}
      <Link className="ans-more" href="/this-weekend">{w?.more ? `${w.more} more this weekend` : "The whole weekend"} ›</Link>
    </Shell>
  );
}

type Hit = { f: Flight; dir: "arr" | "dep"; ap: AirportId };
function Flights({ q, find }: { q: string; find: string }) {
  const [hits, setHits] = useState<Hit[] | null | "off">(null);
  useEffect(() => {
    if (find.length < 2) { setHits([]); return; }
    let live = true;
    setHits(null);
    const id = setTimeout(() => {
      Promise.all((["LCA", "PFO"] as AirportId[]).map((ap) => fetch(`/api/flights/${ap}`).then((r) => (r.ok ? (r.json() as Promise<Board>) : null)).catch(() => null)))
        .then((boards) => {
          if (!live) return;
          if (boards.every((b) => !b)) { setHits("off"); return; }
          const out: Hit[] = [];
          for (const b of boards) if (b) {
            for (const f of findFlights(b.arrivals, find)) out.push({ f, dir: "arr", ap: b.airport });
            for (const f of findFlights(b.departures, find)) out.push({ f, dir: "dep", ap: b.airport });
          }
          const now = Date.now();
          out.sort((x, y) => Math.abs(x.f.schedAt - now) - Math.abs(y.f.schedAt - now));
          setHits(out.slice(0, 4));
        });
    }, 500); // wait until the typing stops: each board is one request
    return () => { live = false; clearTimeout(id); };
  }, [find]);
  return (
    <Shell title={find.length >= 2 ? `Flights: ${find.toUpperCase()}` : "Flights today"} eyebrow="Larnaca and Paphos airports" q={q}>
      {find.length < 2 ? <p className="ans-note">Type a flight number or a city, for example &ldquo;flight FR2212&rdquo; or &ldquo;flight from Manchester&rdquo;.</p>
        : hits === "off" ? <Off /> : !hits ? <Ghost /> : !hits.length ? <p className="ans-note">Nothing by that number or city on today&apos;s boards.</p> : (
          <ul className="ans-rows">
            {hits.map(({ f, dir, ap }) => (
              <li key={`${ap}${dir}${f.no}${f.schedAt}`}>
                <span className="ans-row-t"><strong>{f.no} · {dir === "arr" ? "from" : "to"} {f.place}</strong><span>{AIRPORTS[ap].town} {dir === "arr" ? "arrival" : "departure"} · due {f.sched}</span></span>
                <span className={`ans-state is-${f.state}`}>{stateText(f, dir)}</span>
              </li>
            ))}
          </ul>
        )}
      <p className="ans-note">The airline and the airport have the final word.</p>
      <Link className="ans-more" href="/flights">The full live boards ›</Link>
    </Shell>
  );
}

function Bus({ q, to, lookup }: { q: string; to?: string; lookup?: (name: string) => { n: string; h: string } | null }) {
  const town = to ? BUS_TOWNS.find((t) => to.startsWith(t) || (t === "nicosia" && to.startsWith("lefkosia")) || (t === "limassol" && to.startsWith("lemesos")) || (t === "paphos" && to.startsWith("pafos")) || (t === "larnaca" && to.startsWith("larnaka"))) : undefined;
  const place = to && !town ? lookup?.(to) ?? null : null;
  return (
    <Shell title={town ? `Bus to ${town[0].toUpperCase()}${town.slice(1)}` : place ? `Bus to ${place.n}` : "Next buses"} eyebrow="From the official timetables" q={q}>
      {place ? <Link className="ans-more ans-lead" href={`${place.h}#h-dbus`}>Buses that go straight to {place.n} ›</Link> : null}
      {town ? <p className="ans-note">Tap Near me or Near my hotel: your way into {town[0].toUpperCase()}{town.slice(1)} shows first, with when to leave.</p> : null}
      <div className="ans-bus"><BusesNearMe /></div>
      <Link className="ans-more" href="/buses">Every route and stop ›</Link>
    </Shell>
  );
}

/** Christmas and New Year at hotels: how many hotels in each area still have something on, and the guide. */
function Festive({ q }: { q: string }) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => { setToday(cyDate()); }, []);
  const areas = today && !seasonOver(today) ? liveByArea(today) : [];
  return (
    <Shell title="Christmas and New Year at hotels" eyebrow="From each hotel's own brochure" q={q}>
      {today && !areas.length ? <p className="ans-note">This festive season has ended.</p> : (
        <>
          <p className="ans-note">{areas.length ? areas.map((g) => `${g.area} (${g.hotels.length})`).join(" · ") : "\u00a0"}</p>
          <Link className="ans-more ans-lead" href={FESTIVE_HREF}>See the offers, hotel by hotel ›</Link>
          <p className="ans-note">Dates, times and prices as each hotel published them. Book with the hotel.</p>
        </>
      )}
    </Shell>
  );
}

/** The answer itself, above the search results, when the typed words are one of the questions we can answer from our own data. */
export function AnswerCard({ intent, q, lookup }: { intent: Intent; q: string; lookup?: (name: string) => { n: string; h: string } | null }) {
  const k = intent.k;
  useEffect(() => { const id = setTimeout(() => { try { track("Answer", { kind: k }); } catch {} }, 1500); return () => clearTimeout(id); }, [k]);
  switch (intent.k) {
    case "pharmacy": return <Pharmacy q={q} />;
    case "fuel": return <Fuel q={q} />;
    case "weekend": return <Weekend q={q} />;
    case "flight": return <Flights q={q} find={intent.q} />;
    case "bus": return <Bus q={q} to={intent.to} lookup={lookup} />;
    case "weather": return (
      <Shell title="Weather" eyebrow="Forecast by area" q={q}>
        <Link className="ans-more ans-lead" href="/weather">Today and the week ahead, area by area ›</Link>
      </Shell>
    );
    case "plan": return <PlanCard where="search" />;
    case "festive": return <Festive q={q} />;
    case "ask": return (
      <section className="ans ans-q" aria-label="Ask Aphrodite">
        <button type="button" className="btn btn-primary" onClick={() => openAphrodite(q)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/aphrodite-96.webp" alt="" width={26} height={26} />
          <span>Ask Aphrodite: &ldquo;{q.slice(0, 60)}&rdquo;</span>
        </button>
      </section>
    );
  }
}
