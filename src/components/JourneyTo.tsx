"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { liveDelays } from "./NextBuses";
import { clockText, cyClock, lateText, type StopTimes } from "@/lib/busTimes";
import { stopsNear, type StopNear } from "@/lib/direct";
import { fmtD, km } from "@/lib/geo";
import { loadStops } from "@/lib/here";
import { bestToTown, townOf, TOWN_CENTRE, TOWNS, type Hub, type Journey, type Ride } from "@/lib/journey";
import { SPARE } from "@/lib/leaveBy";
import type { LL } from "@/lib/types";

type State = { s: "idle" } | { s: "busy"; town: string } | { s: "ok"; j: Journey; alt?: Journey; now: number; live: boolean } | { s: "none"; town: string };
let hubsP: Promise<Hub[]> | null = null;
const loadHubs = () => (hubsP ??= fetch("/hubs-index.json").then((r) => r.json() as Promise<Hub[]>).catch((e) => { hubsP = null; throw e; }));
const t = (data: Record<string, string>) => { try { track("Journey", data); } catch {} };

function Tag({ r }: { r: Ride }) {
  return r.late !== undefined
    ? <span className={`nb-live${r.late >= 3 ? " late" : ""}`}><i aria-hidden="true" />Live · {lateText(r.late)}</span>
    : <span className="nb-live nb-sched">Timetable</span>;
}

/**
 * "Going to another town?" under Buses near you: one change at most. The local bus (or the walk) to the stop where the
 * intercity bus calls, then the intercity bus, with one time to leave by. Worked out on the phone from the official timetables.
 */
export function JourneyTo({ from, label }: { from: LL; label: string }) {
  const [st, setSt] = useState<State>({ s: "idle" });
  const [towns, setTowns] = useState<string[] | null>(null);

  // only offer towns an intercity bus reaches from stops around here, and never the town you are in
  useEffect(() => {
    let on = true;
    setSt({ s: "idle" });
    loadHubs().then((hubs) => {
      if (!on) return;
      const close = hubs.filter((h) => km(from, [h[1], h[2]]) <= 8);
      const here = new Set(close.filter((h) => km(from, [h[1], h[2]]) <= 4).map((h) => townOf(h[3])));
      setTowns(TOWNS.filter((town) => !here.has(town) && close.some((h) => h[4][town])));
    }).catch(() => setTowns([]));
    return () => { on = false; };
  }, [from[0], from[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = async (town: string) => {
    setSt({ s: "busy", town });
    try {
      const [stops, hubs] = await Promise.all([loadStops(), loadHubs()]);
      const near: StopNear[] = stopsNear(from, stops, 0.8, 5, true);
      const hub = hubs.filter((h) => h[4][town]).map((h) => ({ id: h[0], n: h[3], ll: [h[1], h[2]] as LL, d: km(from, [h[1], h[2]]), rides: h[4][town] }))
        .filter((h) => h.d <= 8).sort((a, b) => a.d - b.d).slice(0, 6);
      const centre = stopsNear(TOWN_CENTRE[town], stops, 0.8, 6, false);
      const ids = [...new Set([...near.map((s) => s.id), ...hub.map((h) => h.id), ...centre.map((s) => s.id)])];
      const data: Record<string, StopTimes> = {};
      const [live] = await Promise.all([
        liveDelays(),
        ...ids.map(async (id) => { const r = await fetch(`/data/bus/${id}.json`).catch(() => null); if (r?.ok) data[id] = await r.json(); }),
      ]);
      const c = cyClock();
      const got = bestToTown(town, near, hub, centre, data, c.date, c.mins, live);
      const j = got?.main;
      setSt(j ? { s: "ok", j, alt: got!.alt, now: c.mins, live: !!live?.size } : { s: "none", town });
      t({ town, found: j ? (j.off ? "direct" : j.first ? "change" : "walk") : "none" });
    } catch { setSt({ s: "none", town }); }
  };

  if (towns && !towns.length) return null;
  const j = st.s === "ok" ? st.j : null;
  const alt = st.s === "ok" ? st.alt : undefined;
  const now = st.s === "ok" ? st.now : 0;
  const on = st.s === "idle" ? "" : st.s === "ok" ? st.j.town : st.town;
  return (
    <section className="jrny" aria-labelledby="h-jrny">
      <h3 id="h-jrny" className="jrny-h">Going to another town?</h3>
      <div className="bnm-btns">
        {!towns ? <span className="bnm-btn" aria-hidden="true" style={{ visibility: "hidden" }}>Larnaca</span> : null}
        {(towns ?? []).map((town) => <button key={town} type="button" className={`bnm-btn${on === town ? " is-on" : ""}`} onClick={() => go(town)}>{town}</button>)}
      </div>
      <div aria-live="polite">
        {st.s === "busy" ? <div className="bnm-ghost" aria-busy="true"><span style={{ height: 220 }} /></div>
          : st.s === "none" ? <p className="bnm-msg">No bus to {st.town} from near {label} in the next few hours with one change or none. <Link href="/buses">See every route</Link>.</p>
          : j ? (
            <div className="jrny-card">
              <p className="jrny-top">
                <b className="leave-by">{j.by <= now ? "Leave now" : `Leave by ${clockText(j.by)}`}</b>
                {j.by - now > 0 && j.by - now < 60 ? <span className="here-when">{j.by - now} min</span> : null}
              </p>
              <ol className="jrny-steps">
                <li><span className="jrny-dot" aria-hidden="true" /><span className="jrny-t"><b>Walk to <Link href={`/buses/stop/${j.from.id}`}>{j.from.n}</Link></b><small>{fmtD(j.from.d)}, about {j.walk} min on foot (estimate)</small></span></li>
                {j.first ? (
                  <li><span className="busnum here-bus">{j.first.route}</span><span className="jrny-t"><b>{clockText(j.first.at)} to {j.hub.n}</b><small>Gets there about {clockText(j.first.arr)}{j.first.est ? " (estimate)" : ""}</small></span><Tag r={j.first} /></li>
                ) : null}
                {j.first ? (
                  <li><span className="jrny-dot" aria-hidden="true" /><span className="jrny-t"><b>Change at {j.hub.n}</b><small>{j.spare} minutes to spare</small></span></li>
                ) : null}
                <li><span className="busnum here-bus">{j.second.route}</span><span className="jrny-t"><b>{clockText(j.second.at)} to {j.town}</b><small>{j.off ? `No change. Get off at ${j.off.n} about ${clockText(j.second.at + j.ride!)}, ${fmtD(j.off.d)} from the centre` : j.ride ? `In ${j.town} from about ${clockText(j.second.at + j.ride)}, ${j.ride >= 60 ? `${Math.floor(j.ride / 60)} h ${j.ride % 60} min` : `${j.ride} min`} on the bus` : `Direct to ${j.town}`}</small></span><Tag r={j.second} /></li>
              </ol>
              {alt ? <p className="jrny-alt">{alt.off
                ? <>Or with no change: <b>{alt.second.route}</b> at {clockText(alt.second.at)} from {alt.from.n}, in {alt.town} about {clockText(alt.second.at + alt.ride!)}.</>
                : <>Or the intercity bus: <b>{alt.second.route}</b> at {clockText(alt.second.at)} from {alt.hub.n}{alt.first ? ` (take the ${alt.first.route} at ${clockText(alt.first.at)} to get there)` : ""}{alt.ride ? `, in ${alt.town} about ${clockText(alt.second.at + alt.ride)}` : ""}.</>}</p> : null}
              <p className="nb-note">{j.after ? `Miss it and the next bus to ${j.town} is at ${clockText(j.after)}. ` : ""}Bus times are from the official timetable; “Live” means the bus is reporting. Walking time is an estimate from {label}, with {SPARE} minutes to spare at the stop.</p>
            </div>
          ) : null}
      </div>
    </section>
  );
}
