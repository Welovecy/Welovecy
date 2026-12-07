"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { clockText, cyClock, type StopTimes } from "@/lib/busTimes";
import { lastBack, stopsNear, type Back } from "@/lib/direct";
import { fmtD, km, taxiRange, walkMinutes } from "@/lib/geo";
import { loadStops } from "@/lib/here";
import { down5, SPARE } from "@/lib/leaveBy";
import { useBase } from "@/lib/store";
import type { LL } from "@/lib/types";

type State = { s: "wait" } | { s: "done"; last: Back | null; now: number };

/**
 * "The way back" on a cafe, restaurant or bar: the last direct bus from here to the hotel or starting point
 * the visitor chose on this phone, and a taxi range for after it. Shown only when a base is set and it is
 * further than a short walk. From the official timetables, worked out on the phone.
 */
export function WayBack({ ll, name }: { ll: LL; name: string }) {
  const base = useBase();
  const [st, setSt] = useState<State>({ s: "wait" });
  const box = useRef<HTMLElement>(null);
  const far = !!base && km(base.ll, ll) > 0.8;

  useEffect(() => {
    const el = box.current;
    if (!el || !base || !far) return;
    const run = async () => {
      const stops = await loadStops();
      const out = stopsNear(ll, stops, 0.8, 6, true);
      const home = stopsNear(base.ll, stops, 1.0, 6, false);
      const data: Record<string, StopTimes> = {};
      await Promise.all([...out, ...home].map(async (s) => { if (data[s.id]) return; const r = await fetch(`/data/bus/${s.id}.json`).catch(() => null); if (r?.ok) data[s.id] = await r.json(); }));
      // before 04:00 the night still belongs to yesterday's timetable day
      const c0 = cyClock();
      const early = c0.mins < 240;
      const c = early ? { date: cyClock(new Date(Date.now() - 864e5)).date, mins: c0.mins + 1440 } : c0;
      // each nearby stop on its own, so the same bus is offered from the nearest stop, not one further down the road
      const each = out.map((s) => lastBack([s], home, data, c.date).last).filter((x): x is Back => !!x);
      const top = Math.max(-1, ...each.map((x) => x.at));
      const last = each.find((x) => x.at >= top - 6) ?? null;
      setSt({ s: "done", last, now: c.mins });
      try { track("Way back", { found: !last ? "none" : last.at > c.mins ? "bus" : "gone" }); } catch {}
    };
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); run().catch(() => setSt({ s: "done", last: null, now: cyClock().mins })); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [base?.id, ll.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!base || !far) return null;
  const [lo, hi] = taxiRange(km(base.ll, ll));
  const taxi = `€${lo}–${hi} by taxi (estimate)`;
  const l = st.s === "done" ? st.last : null;
  const walk = l ? walkMinutes(l.from.d) : 0;
  return (
    <section ref={box} className="dsec dbus wayback" aria-labelledby="h-wayback">
      <h2 id="h-wayback" className="dsec-h">The way back</h2>
      <div className="dbus-out" aria-live="polite">
        {st.s === "wait" ? <div className="bnm-ghost" aria-busy="true"><span style={{ height: 76 }} /></div>
          : l && l.at > st.now ? (
            <>
              <Link href={`/buses/stop/${l.from.id}`} className="dbus-row">
                <span className="busnum here-bus">{l.route}</span>
                <span className="here-row-t">
                  <b className="leave-by">Last bus back {clockText(l.at)}</b>
                  <small className="dbus-l">To {base.n}. Leave {name} by {clockText(Math.max(down5(l.at - walk - SPARE), st.now))}</small>
                  <small className="dbus-l">From {l.from.n}, {fmtD(l.from.d)}, about {walk} min on foot (estimate)</small>
                </span>
              </Link>
              <p className="dbus-back">After that, about {taxi}.</p>
            </>
          ) : l ? (
            <div className="dbus-back is-warn" role="status">
              <p><b>The last direct bus back to {base.n} left at {clockText(l.at)}.</b></p>
              <p>It is about {taxi}.</p>
            </div>
          ) : (
            <div className="dbus-back is-warn" role="status">
              <p><b>No direct bus from here back to {base.n} today.</b></p>
              <p>It is about {taxi}. You may be able to change buses: <Link href="/buses">see all routes</Link>.</p>
            </div>
          )}
      </div>
      {st.s === "done" ? <p className="nb-note">Direct buses only, from the official timetable. Walking time and the taxi fare are estimates.</p> : null}
    </section>
  );
}
