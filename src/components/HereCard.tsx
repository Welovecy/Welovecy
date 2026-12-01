"use client";
import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { cyClock, nextDepartures, whenText, type Departure, type StopTimes } from "@/lib/busTimes";
import { fmtD } from "@/lib/geo";
import { loadHere, loadStops, locate, nearestStops, saveHere, whereIs, type Here, type NearStop } from "@/lib/here";
import type { LL } from "@/lib/types";

type State = { s: "idle" } | { s: "busy" } | { s: "off" } | { s: "lost" } | { s: "here"; here: Here; stop?: NearStop; bus?: Departure | null };

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };

/**
 * "Where am I?" under Aphrodite's box. One tap asks the phone for its location; the answer is worked
 * out here in the browser from our own records and said the way a local would: the town, the nearest
 * place people know, the next bus from the closest stop. Nothing about the location leaves the phone.
 */
export function HereCard({ districts }: { districts: Record<string, string> }) {
  const [st, setSt] = useState<State>({ s: "idle" });

  const resolve = async (ll: LL, how: string) => {
    try {
      const [idx, stops] = await Promise.all([loadHere(), loadStops()]);
      const here = whereIs(ll, idx);
      if (!here.town || here.far) { setSt({ s: "lost" }); t("Where am I", { result: "outside" }); return; }
      saveHere(ll);
      const stop = nearestStops(ll, stops, 1, 0.8)[0];
      setSt({ s: "here", here, stop, bus: stop ? undefined : null });
      t("Where am I", { result: "found", how });
      if (stop) {
        const times = await fetch(`/data/bus/${stop.id}.json`).then((r) => (r.ok ? (r.json() as Promise<StopTimes>) : null)).catch(() => null);
        const c = cyClock();
        const bus = times ? nextDepartures({ [stop.id]: times }, c.date, c.mins, 1, 3 * 60)[0] ?? null : null;
        setSt({ s: "here", here, stop, bus });
      }
    } catch { setSt({ s: "lost" }); }
  };

  const find = async () => {
    setSt({ s: "busy" });
    const ll = await locate();
    if (!ll) { setSt({ s: "off" }); t("Where am I", { result: "denied" }); return; }
    resolve(ll, "tap");
  };

  if (st.s === "idle") {
    return (
      <button type="button" className="here-ask" onClick={find}>
        <span className="here-ic" aria-hidden="true"><Arrow /></span>
        <span className="here-ask-t"><b>Where am I?</b><small>Your town and the next bus</small></span>
        <span className="chev" aria-hidden="true">›</span>
      </button>
    );
  }

  return (
    <section className="here" aria-live="polite" aria-busy={st.s === "busy"}>
      {st.s === "busy" ? (
        <>
          <div className="here-head"><span className="here-ic is-busy" aria-hidden="true"><Arrow /></span><div><small>Finding you</small><p className="here-town here-ghost" /><p className="here-near here-ghost short" /></div></div>
          <ul className="here-rows" aria-hidden="true">{[0, 1, 2].map((i) => <li key={i} className="here-row" />)}</ul>
          <p className="here-note">&nbsp;</p>
        </>
      ) : st.s === "off" ? (
        <div className="here-head"><span className="here-ic" aria-hidden="true"><Arrow /></span><div><small>Location is off</small><p className="here-msg">Turn on location for this site in your browser settings, or <Link href="/search">search for a place</Link> instead.</p></div></div>
      ) : st.s === "lost" ? (
        <div className="here-head"><span className="here-ic" aria-hidden="true"><Arrow /></span><div><small>We couldn&apos;t place you</small><p className="here-msg">We cover the Republic of Cyprus. <Link href="/search">Search for a place</Link> to start from there.</p></div></div>
      ) : (
        <>
          <div className="here-head">
            <span className="here-ic is-on" aria-hidden="true"><Arrow /></span>
            <div style={{ minWidth: 0 }}>
              <small>You&apos;re in</small>
              <p className="here-town">{st.here.town}</p>
              {st.here.mark ? <p className="here-near">Near {st.here.mark.n}</p> : null}
            </div>
            <button type="button" className="here-change" onClick={find} aria-label="Find me again">Update</button>
          </div>
          <ul className="here-rows">
            {st.stop ? (
              <li>
                <Link href={`/buses/stop/${st.stop.id}`} className="here-row">
                  <span className="busnum here-bus">{st.bus ? st.bus.route : "BUS"}</span>
                  <span className="here-row-t">
                    <b>{st.bus === undefined ? "Next bus…" : st.bus ? `To ${st.bus.to}` : "No bus due for a while"}</b>
                    <small className="two">From {st.stop.n}, {fmtD(st.stop.d)} away</small>
                  </span>
                  {st.bus ? <span className="here-when">{whenText(st.bus.at, cyClock().mins)}</span> : null}
                </Link>
              </li>
            ) : null}
            <li>
              <Link href={st.here.mark?.href ?? "/around"} className="here-row">
                <span className="here-dot" aria-hidden="true"><Pin /></span>
                <span className="here-row-t"><b>What&apos;s around here</b><small>Food, beaches, shops and buses, by walking time</small></span>
                <span className="chev" aria-hidden="true">›</span>
              </Link>
            </li>
            {st.here.area && districts[st.here.area] ? (
              <li>
                <Link href={`/pharmacies-on-duty/${districts[st.here.area]}`} className="here-row">
                  <span className="here-dot is-green" aria-hidden="true"><Cross /></span>
                  <span className="here-row-t"><b>Pharmacies open tonight</b><small>The official rota for this district</small></span>
                  <span className="chev" aria-hidden="true">›</span>
                </Link>
              </li>
            ) : null}
          </ul>
          <p className="here-note">Worked out on your phone. Your location isn&apos;t sent or stored.</p>
        </>
      )}
    </section>
  );
}

const Arrow = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20.5 3.5 3.8 10.6c-.8.4-.7 1.5.1 1.7l6.6 1.6 1.6 6.6c.2.8 1.3.9 1.7.1L20.5 3.5Z" /></svg>;
const Pin = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
const Cross = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>;
