"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { clockText, cyClock, type StopTimes } from "@/lib/busTimes";
import { directBuses, lastBack, stopsNear, type Back, type Direct } from "@/lib/direct";
import { fmtD, km, taxiRange, walkMinutes } from "@/lib/geo";
import { loadStops, locate, saveHere } from "@/lib/here";
import { useBase } from "@/lib/store";
import type { LL } from "@/lib/types";

type From = { how: "me" | "base"; ll: LL; label: string };
type Ret = { last: Back | null; first: Back | null };
type State = { s: "idle" } | { s: "busy"; from?: From } | { s: "off" } | { s: "done"; from: From; list: Direct[]; walk: boolean; back?: Ret; late?: boolean };

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };
const files = new Map<string, Promise<StopTimes | null>>();
const stopFile = (id: string) => {
  if (!files.has(id)) files.set(id, fetch(`/data/bus/${id}.json`).then((r) => (r.ok ? (r.json() as Promise<StopTimes>) : null)).catch(() => null));
  return files.get(id)!;
};

/**
 * "Direct buses to here" on a place: from where you are, or from your hotel or starting point.
 * Only buses that go straight there, from the official timetables, worked out on the phone.
 */
export function DirectBuses({ ll, name }: { ll: LL; name: string }) {
  const base = useBase();
  const [st, setSt] = useState<State>({ s: "idle" });

  const run = async (from: From) => {
    setSt({ s: "busy", from });
    try {
      if (km(from.ll, ll) <= 0.8) { setSt({ s: "done", from, list: [], walk: true }); return; }
      const stops = await loadStops();
      const a = stopsNear(from.ll, stops, 1.0, 5, true);
      const b = stopsNear(ll, stops, 0.8, 6, false);
      // the way back: buses leaving stops near the place, getting off near where they started
      const bOut = stopsNear(ll, stops, 0.8, 6, true);
      const aIn = stopsNear(from.ll, stops, 1.0, 6, false);
      const data: Record<string, StopTimes> = {};
      await Promise.all([...a, ...b, ...bOut, ...aIn].map(async (s) => { if (data[s.id]) return; const f = await stopFile(s.id); if (f) data[s.id] = f; }));
      const c = cyClock();
      const all = directBuses(a, b, data, c.date, c.mins, 6);
      const back = lastBack(bOut, aIn, data, c.date);
      // never offer a trip out with no bus back: you need the last bus back to leave at least 15 minutes after you arrive
      const arrive = (d: Direct) => (d.at + (d.ride ?? Math.round(km(d.from.ll, d.off.ll) * 2.5))) % 1440;
      const keep = back.last ? all.filter((d) => back.last!.at >= arrive(d) + 15) : all;
      const list = keep.slice(0, 3);
      const late = all.length > 0 && keep.length === 0;
      setSt({ s: "done", from, list, walk: false, back, late });
      t("Direct buses", { from: from.how, found: late ? "too late" : String(list.length) });
    } catch { setSt({ s: "done", from, list: [], walk: false }); }
  };
  const me = async () => {
    setSt({ s: "busy" });
    const p = await locate();
    if (!p) { setSt({ s: "off" }); t("Direct buses", { from: "me", found: "denied" }); return; }
    saveHere(p);
    run({ how: "me", ll: p, label: "where you are" });
  };
  // a hotel or starting point the visitor chose on this phone: answer straight away
  useEffect(() => { if (base && base.ll.join() !== ll.join()) run({ how: "base", ll: base.ll, label: base.n }); }, [base?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fromNow = st.s === "done" || (st.s === "busy" && st.from) ? (st as { from: From }).from : null;
  const nowMins = cyClock().mins;

  return (
    <section className="dsec dbus" aria-labelledby="h-dbus">
      <h2 id="h-dbus" className="dsec-h">Direct buses to {name}</h2>
      <div className="bnm-btns">
        <button type="button" className={`bnm-btn${fromNow?.how === "me" ? " is-on" : ""}`} onClick={me}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5 3.8 10.6c-.8.4-.7 1.5.1 1.7l6.6 1.6 1.6 6.6c.2.8 1.3.9 1.7.1L20.5 3.5Z" /></svg>
          From where I am
        </button>
        {base && base.ll.join() !== ll.join() ? (
          <button type="button" className={`bnm-btn${fromNow?.how === "base" ? " is-on" : ""}`} onClick={() => run({ how: "base", ll: base.ll, label: base.n })}>
            From {base.n.length > 24 ? (base.kind === "start" ? "my start" : "my hotel") : base.n}
          </button>
        ) : null}
      </div>
      <div className="dbus-out" aria-live="polite">
        {st.s === "idle" ? <p className="bnm-msg">Buses that go straight here, with no change, from the official timetables. Worked out on your phone; your location isn&apos;t sent or stored.</p>
          : st.s === "busy" ? <div className="bnm-ghost" aria-busy="true"><span style={{ height: 76 }} /><span style={{ height: 76 }} /></div>
          : st.s === "off" ? <p className="bnm-msg">Location is off for this site. Turn it on in your browser settings{base ? <>, or use {base.n}</> : null}.</p>
          : st.walk ? <p className="bnm-msg">You&apos;re about {fmtD(km(st.from.ll, ll))} away, roughly {walkMinutes(km(st.from.ll, ll))} min on foot (estimate). Quicker to walk.</p>
          : st.late ? <TooLate back={st.back!} dist={km(st.from.ll, ll)} nowMins={nowMins} />
          : !st.list.length ? <p className="bnm-msg">No direct bus from {st.from.how === "me" ? "where you are" : st.from.label} in the next few hours. You may need to change buses: <Link href="/buses">see all routes</Link>, or ask Aphrodite.</p>
          : (
            <ul className="dbus-list">
              {st.list.map((d) => (
                <li key={d.route + d.to}>
                  <Link href={`/buses/stop/${d.from.id}`} className="dbus-row">
                    <span className="busnum here-bus">{d.route}</span>
                    <span className="here-row-t">
                      <b>{d.at - nowMins <= 0 ? "Leaving now" : `Leaves ${d.at >= 1440 ? "tomorrow " : ""}${clockText(d.at)}`}{d.ride ? ` · ${d.ride} min ride` : ""}</b>
                      <small className="dbus-l">From {d.from.n}, {fmtD(d.from.d)} walk</small>
                      <small className="dbus-l">Get off at {d.off.n}{d.ride ? "" : " (end of the line)"}, then {fmtD(d.off.d)} on foot</small>
                    </span>
                    {d.at - nowMins < 60 ? <span className="here-when">{d.at - nowMins <= 0 ? "Now" : `${d.at - nowMins} min`}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
      </div>
      {st.s === "done" && st.list.length ? <BackLine back={st.back} dist={km(st.from.ll, ll)} label={st.from.how === "me" ? "where you are" : st.from.label} /> : null}
      {st.s === "done" && st.list.length ? <p className="nb-note">Departure and ride times are from the official timetable, so allow for traffic. From {st.from.how === "me" ? "where you are" : st.from.label}.</p> : null}
    </section>
  );
}

function taxi(d: number) {
  const [lo, hi] = taxiRange(d);
  return `€${lo}–${hi} by taxi (estimate)`;
}

/** Shown under the list: when the last direct bus back leaves, so nobody goes out without a way home. */
function BackLine({ back, dist, label }: { back?: Ret; dist: number; label: string }) {
  if (!back) return null;
  if (!back.last) return <p className="dbus-back is-warn"><b>No direct bus back to {label} today.</b> Plan to change buses or take a taxi back, about {taxi(dist)}.</p>;
  return <p className="dbus-back"><b>Last direct bus back: {clockText(back.last.at)}</b> ({back.last.route}) from {back.last.from.n}. After that, about {taxi(dist)}.</p>;
}

/** Every bus out would arrive after the last bus back has gone. */
function TooLate({ back, dist, nowMins }: { back: Ret; dist: number; nowMins: number }) {
  const gone = back.last && back.last.at <= nowMins;
  return (
    <div className="dbus-back is-warn" role="status">
      <p><b>Too late for a bus there and back today.</b></p>
      {back.last ? <p>The last direct bus back {gone ? "left" : "leaves"} at {clockText(back.last.at)}{gone ? "" : ", before a bus out would get you there"}.</p> : null}
      <p>A taxi is about {taxi(dist)} each way.</p>
    </div>
  );
}

