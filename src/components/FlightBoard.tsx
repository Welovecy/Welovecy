"use client";
import { tr, type Lang } from "@/lib/el";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { SlidePill } from "./SlidePill";
import { AIRPORTS, findFlights, stateText, type AirportId, type Board, type Flight } from "@/lib/flights";

type Dir = "arrivals" | "departures";
type Only = "all" | "delayed" | "cancelled";
const t = (data: Record<string, string>) => { try { track("Flights", data); } catch {} };
const clock = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Nicosia" });
const TONE: Record<Flight["state"], string> = { scheduled: "", ontime: "ok", early: "ok", checkin: "ok", boarding: "go", closed: "warn", departed: "done", enroute: "ok", landed: "done", delayed: "warn", cancelled: "bad", diverted: "bad" };
const DONE = new Set<Flight["state"]>(["landed", "departed"]);
/** A new time worth showing: five minutes or more either way, and the flight hasn't already landed or left. */
const moved = (f: Flight) => !!f.now && Math.abs(f.delay ?? 0) >= 5 && !DONE.has(f.state);
const late = (f: Flight) => f.state === "delayed";
const off = (f: Flight) => f.state === "cancelled" || f.state === "diverted";

/** The pill stays short: the new time is already shown on the left. */
const pill = (f: Flight, d: "arr" | "dep", T: (en: string) => string) => (f.state === "delayed" ? T("Delayed") : f.state === "early" ? T("Early") : f.state === "enroute" ? T("In the air") : stateText(f, d, T));

/** The live board: pick the airport, arrivals or departures, then find a flight by number or city. */
export function FlightBoard({ first = "LCA", lang }: { first?: AirportId; lang?: Lang }) {
  const T = (en: string) => tr(lang, en);
  const el = lang === "el";
  const [airport, setAirport] = useState<AirportId>(first);
  const [dir, setDir] = useState<Dir>("arrivals");
  const [only, setOnly] = useState<Only>("all");
  const [q, setQ] = useState("");
  const [board, setBoard] = useState<Board | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    const load = () => fetch(`/api/flights/${airport}`).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((b) => { if (live) setBoard(b); });
    setBoard(undefined);
    load();
    const id = setInterval(() => { if (document.visibilityState === "visible") load(); }, 15 * 60_000);
    return () => { live = false; clearInterval(id); };
  }, [airport]);

  const all = board ? board[dir] : [];
  // without a search, start an hour back so a flight that has just landed is still in view
  const recent = useMemo(() => (board ? all.filter((f) => f.schedAt > board.at - 60 * 60_000 || !DONE.has(f.state)) : []), [board, all]);
  const counts = { all: recent.length, delayed: recent.filter(late).length, cancelled: recent.filter(off).length };
  const list = useMemo(() => {
    const base = q ? findFlights(all, q) : recent;
    return only === "delayed" ? base.filter(late) : only === "cancelled" ? base.filter(off) : base;
  }, [all, recent, q, only]);
  const a = AIRPORTS[airport];
  // the line between what has happened and what is still to come
  const split = board && !q && only === "all" ? list.findIndex((f) => !DONE.has(f.state) && (f.schedAt + (f.delay ?? 0) * 60_000) >= board.at) : -1;
  const d = dir === "arrivals" ? "arr" : "dep";

  return (
    <section className="fb" aria-label="Live flights">
      <div className="seg t-pills fb-seg" role="tablist" aria-label="Airport">
        <SlidePill k={airport} />
        {(Object.keys(AIRPORTS) as AirportId[]).map((id) => (
          <button key={id} type="button" role="tab" aria-selected={airport === id} onClick={() => { setAirport(id); setOnly("all"); t({ airport: id }); }}>{T(AIRPORTS[id].town)} <span className="fb-code">{id}</span></button>
        ))}
      </div>
      <div className="seg t-pills fb-seg" role="tablist" aria-label="Arrivals or departures">
        <SlidePill k={dir} />
        {(["arrivals", "departures"] as Dir[]).map((x) => (
          <button key={x} type="button" role="tab" aria-selected={dir === x} onClick={() => { setDir(x); setOnly("all"); t({ dir: x }); }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={x === "arrivals" ? "fb-land" : "fb-take"}><path d="M3 18h18M5 13l4 1 9-5c1.5-.8 2.6.9 1.2 1.9L13 15l-3 5-1.5-.4.5-4-3 .9L4 15z" /></svg>
            {T(x === "arrivals" ? "Arrivals" : "Departures")}
          </button>
        ))}
      </div>

      <label className="fb-find">
        <span className="sr">Find a flight</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input type="search" inputMode="search" enterKeyHint="search" placeholder={T("Flight number or city")} value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => { if (q) t({ find: "used" }); }} />
      </label>

      <div className="fb-bar">
        <div className="fb-only" role="group" aria-label="Show">
          {(["all", "delayed", "cancelled"] as Only[]).map((o) => (
            <button key={o} type="button" aria-pressed={only === o} className={`fb-chip ${o}${only === o ? " is-on" : ""}`} disabled={!board || (o !== "all" && !counts[o])} onClick={() => { setOnly(o); t({ only: o }); }}>
              {T(o === "all" ? "All" : o === "delayed" ? "Delayed" : "Cancelled")}{board ? <b>{counts[o]}</b> : null}
            </button>
          ))}
        </div>
        {board ? <span className="fb-live"><i aria-hidden="true" />{T("Updated")} {clock(board.at)}</span> : null}
      </div>

      <div className="fb-out" aria-live="polite">
        {board === undefined ? <div className="bnm-ghost" aria-busy="true" style={{ ["--stop-h" as string]: "68px" }}>{Array.from({ length: 6 }, (_, i) => <span key={i} />)}</div>
          : board === null && el ? <p className="bnm-msg">{T("The live board isn't answering right now. Check with Hermes Airports or your airline.")}</p>
          : board === null ? <p className="bnm-msg">The live board isn&apos;t answering right now. Check <a href={a.official} target="_blank" rel="noopener noreferrer">Hermes Airports&apos; {a.name} board</a> or your airline.</p>
          : !list.length && el ? <p className="bnm-msg">{T(q ? "Nothing matches your search. Check the flight number, or try the city." : "No flights to show for the next few hours.")}</p>
          : !list.length ? <p className="bnm-msg">{q ? `Nothing matches “${q}” in ${dir} at ${a.name} for the next few hours. Check the flight number, or try the city.` : only !== "all" ? `No ${only} ${dir} at ${a.name} right now.` : `No ${dir} listed at ${a.name} for the next few hours.`}</p>
          : (
            <ul className="ios-group fb-list" key={airport + dir + only}>
              {list.slice(0, q ? 30 : 70).map((f, i) => (
                <li key={f.no + f.schedAt} style={{ ["--i" as string]: Math.min(i, 10) }} className={DONE.has(f.state) ? "is-done" : ""}>
                  {i === split && split > 0 ? <div className="fb-now" role="separator"><span>{T("Now")} · {clock(board.at)}</span></div> : null}
                  <details className="fb-item">
                    <summary className="fb-row">
                      <span className="fb-time">{moved(f) ? <><b className="is-old">{f.sched}</b><em className={late(f) ? "is-late" : ""}>{f.now}</em></> : <b>{f.sched}</b>}</span>
                      <span className="fb-main">
                        <strong>{f.place}</strong>
                        <span>{f.no} · {f.airline}</span>
                      </span>
                      {el && f.state === "scheduled" ? null : <span className={`fb-state ${TONE[f.state]}`}>{pill(f, d, T)}</span>}
                    </summary>
                    <div className="fb-more">
                      <dl className={el ? "fb-dl-1" : undefined}>
                        <div><dt>{T("Scheduled")}</dt><dd>{f.sched}</dd></div>
                        {f.now ? <div><dt>{T(DONE.has(f.state) ? (dir === "arrivals" ? "Landed" : "Left") : "Now expected")}</dt><dd>{f.now}{f.delay && Math.abs(f.delay) >= 5 ? ` (${tr(lang, f.delay > 0 ? "{n} min late" : "{n} min early", Math.abs(f.delay))})` : ""}</dd></div> : null}
                        {f.gate ? <div><dt>{T("Gate")}</dt><dd>{f.gate}</dd></div> : null}
                        {f.belt ? <div><dt>{T("Bags")}</dt><dd>{T("Belt")} {f.belt}</dd></div> : null}
                        {f.also?.length ? <div><dt>{T("Also sold as")}</dt><dd>{f.also.join(", ")}</dd></div> : null}
                      </dl>
                      {!f.live ? <p>{T("We only have the timetable for this flight, not a live update.")}</p> : null}
                      <p>{T(dir === "arrivals" ? "Meeting them? Allow time after landing for passports and bags." : "Check in and gate times are your airline's to confirm.")} {el ? null : <Link href={dir === "arrivals" ? "/guides" : "/buses"} prefetch={false}>{dir === "arrivals" ? `Getting from ${a.name}` : "Buses to the airport"}</Link>}</p>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
      </div>
      {board && el ? <p className="nb-note">{T("Refreshed every 15 minutes. “Scheduled” means we only have the timetable for that flight, not a live update. Your airline and Hermes Airports have the final word. Flight data: AeroDataBox.")}</p> : null}
      {board && !el ? (
        <p className="nb-note">
          Refreshed every 15 minutes. “Scheduled” means we only have the timetable for that flight, not a live update. Your airline and <a href={a.official} target="_blank" rel="noopener noreferrer">Hermes Airports</a> have the final word, so check with them before you set off. Flight data: AeroDataBox.
        </p>
      ) : null}
    </section>
  );
}
