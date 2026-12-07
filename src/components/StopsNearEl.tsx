"use client";
import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { tr } from "@/lib/el";
import { fmtD } from "@/lib/geo";
import { loadStops, locate, nearestStops, recentHere, saveHere, type NearStop } from "@/lib/here";
import { NextBuses } from "./NextBuses";

const T = (en: string) => tr("el", en);
type State = { s: "idle" } | { s: "busy" } | { s: "denied" } | { s: "done"; stops: NearStop[]; names: { id: Record<string, string>; name: Record<string, string> } };

/** "Stops near me" in Greek: one tap, the nearest stops with their next buses. The location never leaves the phone. */
export function StopsNearEl() {
  const [st, setSt] = useState<State>({ s: "idle" });
  const go = async () => {
    setSt({ s: "busy" });
    const ll = recentHere() ?? (await locate());
    if (!ll) { setSt({ s: "denied" }); return; }
    saveHere(ll);
    const [stops, names] = await Promise.all([loadStops(), fetch("/stops-el.json").then((r) => (r.ok ? r.json() : null)).catch(() => null).then((x) => x ?? { id: {}, name: {} })]);
    const near = nearestStops(ll, stops, 4);
    setSt({ s: "done", stops: near, names });
    try { track("Buses near", { found: String(near.length), lang: "el" }); } catch {}
  };
  return (
    <section className="ios-sec" aria-labelledby="h-near-el">
      <h2 id="h-near-el" className="ios-h">{T("Stops near me")}</h2>
      {st.s !== "done" ? (
        <>
          <button type="button" className="btn btn-primary" onClick={go} disabled={st.s === "busy"} style={{ justifySelf: "start" }}>{T(st.s === "busy" ? "Finding you…" : "Find the stops near me")}</button>
          <p className="ios-foot" role="status">{T(st.s === "denied" ? "Location isn't available. Allow it in your browser, or open your stop from a sticker." : "Your location stays on your phone. We never send or keep it.")}</p>
        </>
      ) : !st.stops.length ? <p className="ios-foot" role="status">{T("No bus stop within 1.2 km of you.")}</p> : (
        <div style={{ display: "grid", gap: 18 }} aria-live="polite">
          {st.stops.map((s) => (
            <div key={s.id} style={{ display: "grid", gap: 4 }}>
              <Link href={`/el/buses/stop/${s.id}`} className="dlink" style={{ whiteSpace: "normal", fontSize: 17 }}>{st.names.id[s.id] ?? s.n} <span aria-hidden="true">›</span></Link>
              <small className="muted">{fmtD(s.d)} {T("away")}</small>
              <NextBuses ids={[s.id]} limit={2} note={false} lang="el" names={st.names.name} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
