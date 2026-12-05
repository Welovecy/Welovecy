"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { clockText, cyClock, type Departure, type StopTimes } from "@/lib/busTimes";
import { stopsNear, type StopNear } from "@/lib/direct";
import { fmtD, km } from "@/lib/geo";
import { loadStops, locate, saveHere } from "@/lib/here";
import { lastToday, leaveTimes, SPARE, type Leave } from "@/lib/leaveBy";
import { headText } from "@/lib/journey";
import type { LL } from "@/lib/types";

type State = { s: "wait" } | { s: "done"; list: Leave[]; last: Departure[]; me: boolean; now: number } | { s: "none" } | { s: "off" };
const t = (data: Record<string, string>) => { try { track("Leave by", data); } catch {} };

/**
 * "Leaving by bus" on a beach or sight: the next buses from the stops nearby, and when to leave to catch each one
 * (departure, minus the walk as an estimate, minus a few minutes to spare). From the official timetables, on the phone.
 */
export function LeaveBy({ ll, name }: { ll: LL; name: string }) {
  const [st, setSt] = useState<State>({ s: "wait" });
  const box = useRef<HTMLElement>(null);

  const run = async (from: LL, me: boolean) => {
    const stops = await loadStops();
    const near: StopNear[] = stopsNear(ll, stops, 0.8, 4, true).map((s) => ({ ...s, d: km(from, s.ll) }));
    if (!near.length) { setSt({ s: "none" }); return; }
    const data: Record<string, StopTimes> = {};
    await Promise.all(near.map(async (s) => { const r = await fetch(`/data/bus/${s.id}.json`).catch(() => null); if (r?.ok) data[s.id] = await r.json(); }));
    const c = cyClock();
    const list = leaveTimes(near, data, c.date, c.mins, 3);
    // at a busy stop the full list of last buses runs to a page: keep it to the airport bus there
    const all = lastToday(near, data, c.date, c.mins);
    const last = all.length <= 3 ? all : all.filter((d) => /airport/i.test(d.to));
    setSt(list.length ? { s: "done", list, last, me, now: c.mins } : { s: "none" });
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); run(ll, false).catch(() => setSt({ s: "none" })); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ll.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const me = async () => {
    const p = await locate();
    if (!p) { setSt({ s: "off" }); t({ from: "me", found: "denied" }); return; }
    saveHere(p);
    const close = km(p, ll) <= 1.5;
    await run(close ? p : ll, close);
    t({ from: close ? "me" : "far" });
  };

  if (st.s === "none") return null;
  return (
    <section ref={box} className="dsec dbus leave" aria-labelledby="h-leave">
      <h2 id="h-leave" className="dsec-h">Leaving by bus</h2>
      <div className="bnm-btns">
        <button type="button" className={`bnm-btn${st.s === "done" && st.me ? " is-on" : ""}`} onClick={me}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5 3.8 10.6c-.8.4-.7 1.5.1 1.7l6.6 1.6 1.6 6.6c.2.8 1.3.9 1.7.1L20.5 3.5Z" /></svg>
          I&apos;m here: time it from my spot
        </button>
      </div>
      <div className="dbus-out" aria-live="polite">
        {st.s === "wait" ? <div className="bnm-ghost" aria-busy="true"><span style={{ height: 76 }} /><span style={{ height: 76 }} /></div>
          : st.s === "off" ? <p className="bnm-msg">Location is off for this site. Turn it on in your browser settings, or use the times below from {name}.</p>
          : (
            <ul className="dbus-list">
              {st.list.map((d) => (
                <li key={d.route + d.to + d.at}>
                  <Link href={`/buses/stop/${d.from.id}`} className="dbus-row" onClick={() => t({ tap: d.route })}>
                    <span className="busnum here-bus">{d.route}</span>
                    <span className="here-row-t">
                      <b className="leave-by">{d.by <= st.now ? "Leave now" : `Leave by ${clockText(d.by)}`}</b>
                      <small className="dbus-l">{d.air ? <span className="leave-air">Airport bus</span> : null}Bus at {clockText(d.at)} to {headText(d.to, d.op)}</small>
                      <small className="dbus-l">From {d.from.n}, {fmtD(d.from.d)}, about {d.walk} min on foot (estimate)</small>
                    </span>
                    {d.by - st.now > 0 && d.by - st.now < 60 ? <span className="here-when">{d.by - st.now} min</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
      </div>
      {st.s === "done" && st.last.length ? (
        <p className="dbus-back">{st.last.map((d, i) => <span key={d.to}>{i ? <br /> : null}<b>Last bus today to {headText(d.to, d.op)}: {clockText(d.at)}</b> ({d.route})</span>)}</p>
      ) : null}
      {st.s === "done" ? <p className="nb-note">Bus times are from the official timetable. Walking time is an estimate {st.me ? "from where you are" : `from ${name}`}, with {SPARE} minutes to spare at the stop.</p> : null}
    </section>
  );
}
