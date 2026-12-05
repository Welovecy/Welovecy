"use client";
import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { NextBuses } from "./NextBuses";
import { JourneyTo } from "./JourneyTo";
import { directionsTo, howFar } from "@/lib/geo";
import { loadStops, locate, nearestStops, saveHere, type NearStop } from "@/lib/here";
import { useBase } from "@/lib/store";
import type { LL } from "@/lib/types";

type From = { how: "me" | "base"; ll: LL; label: string };
type State = { s: "idle" } | { s: "busy" } | { s: "off" } | { s: "none"; from: From } | { s: "ok"; from: From; stops: NearStop[] };

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };

/**
 * The top of /buses: the closest stops to you (or to where you're staying), each side of the road on its
 * own with where its buses go, and the next buses from each. Worked out on the phone.
 */
export function BusesNearMe() {
  const base = useBase();
  const [st, setSt] = useState<State>({ s: "idle" });

  const show = async (from: From) => {
    setSt({ s: "busy" });
    try {
      const stops = nearestStops(from.ll, await loadStops(), 3, 1.2);
      setSt(stops.length ? { s: "ok", from, stops } : { s: "none", from });
      t("Buses near", { from: from.how, found: String(stops.length) });
    } catch { setSt({ s: "none", from }); }
  };
  const me = async () => {
    setSt({ s: "busy" });
    const ll = await locate();
    if (!ll) { setSt({ s: "off" }); t("Buses near", { from: "me", found: "denied" }); return; }
    saveHere(ll);
    show({ how: "me", ll, label: "you" });
  };

  return (
    <section className="bnm" aria-labelledby="h-bnm">
      <div className="bnm-head">
        <h2 id="h-bnm" className="sheet-h">Buses near {st.s === "ok" || st.s === "none" ? (st.from.how === "base" ? base?.n ?? "your hotel" : "you") : "you"}</h2>
        <div className="bnm-btns">
          <button type="button" className={`bnm-btn${(st.s === "ok" || st.s === "none") && st.from.how === "me" ? " is-on" : ""}`} onClick={me}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5 3.8 10.6c-.8.4-.7 1.5.1 1.7l6.6 1.6 1.6 6.6c.2.8 1.3.9 1.7.1L20.5 3.5Z" /></svg>
            Near me
          </button>
          {base ? (
            <button type="button" className={`bnm-btn${(st.s === "ok" || st.s === "none") && st.from.how === "base" ? " is-on" : ""}`} onClick={() => show({ how: "base", ll: base.ll, label: base.n })}>
              Near {base.kind === "start" ? (base.n.length > 22 ? "my start" : base.n) : "my hotel"}
            </button>
          ) : <Link className="bnm-btn" href="/around">Pick my hotel</Link>}
        </div>
      </div>

      {st.s === "idle" ? <p className="bnm-msg">See the closest stops, which way their buses go and when the next ones leave. Worked out on your phone; your location isn&apos;t sent or stored.</p>
        : st.s === "busy" ? <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>
        : st.s === "off" ? <p className="bnm-msg">Location is off for this site. Turn it on in your browser settings, or {base ? "use Near my hotel" : <Link href="/around">pick where you&apos;re staying</Link>}.</p>
        : st.s === "none" ? <p className="bnm-msg">No bus stop with departures within a 15-minute walk. Try a taxi, or <Link href="/search">search for a place</Link> to start from.</p>
        : (
          <div className="stops">
            <JourneyTo from={st.from.ll} label={st.from.how === "base" ? base?.n ?? "your hotel" : "where you are"} />
            {st.stops.map((s) => (
              <div key={s.id} className="stop">
                <div className="stop-head">
                  <span className="mono k k-bus" aria-hidden="true" style={{ background: "var(--k-bus)" }}>BUS</span>
                  <div style={{ minWidth: 0 }}>
                    <p className="stop-name"><Link href={`/buses/stop/${s.id}`}>{s.n}</Link></p>
                    <p className="stop-dir">{s.to}</p>
                    <p className="muted small">{howFar(s.d)}</p>
                  </div>
                  <a className="dirlink" href={directionsTo(s.ll)} target="_blank" rel="noopener noreferrer" aria-label={`Walking directions to ${s.n}`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z" /></svg>
                  </a>
                </div>
                <NextBuses ids={[s.id]} limit={3} title="Next buses" note={false} />
              </div>
            ))}
            <p className="nb-note">“Timetable” is the official scheduled time at the stop. “Live” means the bus is reporting, so its delay is included.</p>
          </div>
        )}
    </section>
  );
}
