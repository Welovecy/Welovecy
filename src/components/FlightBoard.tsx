"use client";
import { useEffect, useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import { AIRPORTS, findFlights, stateText, type AirportId, type Board, type Flight } from "@/lib/flights";

type Dir = "arrivals" | "departures";
const t = (data: Record<string, string>) => { try { track("Flights", data); } catch {} };
const clock = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Nicosia" });
const TONE: Record<Flight["state"], string> = { scheduled: "", ontime: "ok", early: "ok", checkin: "ok", boarding: "go", closed: "warn", departed: "muted", enroute: "ok", landed: "muted", delayed: "warn", cancelled: "bad", diverted: "bad" };

/** A new time worth showing: five minutes or more either way, and the flight hasn't already landed or left. */
const moved = (f: Flight) => !!f.now && Math.abs(f.delay ?? 0) >= 5 && f.state !== "landed" && f.state !== "departed";

/** The live board: pick the airport, arrivals or departures, then find a flight by number or city. */
export function FlightBoard({ first = "LCA" }: { first?: AirportId }) {
  const [airport, setAirport] = useState<AirportId>(first);
  const [dir, setDir] = useState<Dir>("arrivals");
  const [q, setQ] = useState("");
  const [board, setBoard] = useState<Board | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    const load = () => fetch(`/api/flights/${airport}`).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((b) => { if (live) setBoard(b); });
    setBoard(undefined);
    load();
    const id = setInterval(() => { if (document.visibilityState === "visible") load(); }, 5 * 60_000);
    return () => { live = false; clearInterval(id); };
  }, [airport]);

  const list = useMemo(() => {
    if (!board) return [];
    const all = findFlights(board[dir], q);
    // without a search, start an hour back so a flight that has just landed is still in view
    return q ? all : all.filter((f) => f.schedAt > board.at - 60 * 60_000);
  }, [board, dir, q]);
  const a = AIRPORTS[airport];

  return (
    <section className="fb" aria-label="Live flights">
      <div className="fb-pick" role="tablist" aria-label="Airport">
        {(Object.keys(AIRPORTS) as AirportId[]).map((id) => (
          <button key={id} type="button" role="tab" aria-selected={airport === id} className={`bnm-btn${airport === id ? " is-on" : ""}`} onClick={() => { setAirport(id); t({ airport: id }); }}>{AIRPORTS[id].town} <span className="fb-code">{id}</span></button>
        ))}
      </div>
      <div className="fb-pick" role="tablist" aria-label="Arrivals or departures">
        {(["arrivals", "departures"] as Dir[]).map((d) => (
          <button key={d} type="button" role="tab" aria-selected={dir === d} className={`bnm-btn${dir === d ? " is-on" : ""}`} onClick={() => { setDir(d); t({ dir: d }); }}>{d === "arrivals" ? "Arrivals" : "Departures"}</button>
        ))}
      </div>
      <label className="fb-find">
        <span className="sr">Find a flight</span>
        <input type="search" inputMode="search" placeholder="Flight number or city, e.g. A3 903 or Athens" value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => { if (q) t({ find: "used" }); }} />
      </label>

      <div className="fb-out" aria-live="polite">
        {board === undefined ? <div className="bnm-ghost" aria-busy="true" style={{ ["--stop-h" as string]: "64px" }}>{Array.from({ length: 6 }, (_, i) => <span key={i} />)}</div>
          : board === null ? <p className="bnm-msg">The live board isn&apos;t answering right now. Check <a href={a.official} target="_blank" rel="noopener noreferrer">Hermes Airports&apos; {a.name} board</a> or your airline.</p>
          : !list.length ? <p className="bnm-msg">{q ? `Nothing matches “${q}” in ${dir} at ${a.name} for the next few hours. Check the flight number, or try the city.` : `No ${dir} listed at ${a.name} for the next few hours.`}</p>
          : (
            <ul className="ios-group fb-list">
              {list.slice(0, q ? 30 : 60).map((f) => (
                <li key={f.no + f.schedAt} className="fb-row">
                  <span className="fb-time">{moved(f) ? <><b className="is-old">{f.sched}</b><em className={f.state === "delayed" ? "is-late" : ""}>{f.now}</em></> : <b>{f.sched}</b>}</span>
                  <span className="fb-main">
                    <strong>{f.place}</strong>
                    <span>{f.no}{f.also?.length ? ` · also ${f.also.join(", ")}` : ""} · {f.airline}</span>
                    {f.gate || f.belt ? <span>{f.gate ? `Gate ${f.gate}` : ""}{f.gate && f.belt ? " · " : ""}{f.belt ? `Bags on belt ${f.belt}` : ""}</span> : null}
                  </span>
                  <span className={`fb-state ${TONE[f.state]}`}>{stateText(f, dir === "arrivals" ? "arr" : "dep")}</span>
                </li>
              ))}
            </ul>
          )}
      </div>
      {board ? (
        <p className="nb-note">
          Updated {clock(board.at)}, refreshed every 5 minutes. “Scheduled” means we only have the timetable for that flight, not a live update. Your airline and <a href={a.official} target="_blank" rel="noopener noreferrer">Hermes Airports</a> have the final word, so check with them before you set off. Flight data: AeroDataBox.
        </p>
      ) : null}
    </section>
  );
}
