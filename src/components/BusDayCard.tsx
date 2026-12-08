"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cyClock, type StopTimes } from "@/lib/busTimes";
import { anyReach, busDay, busDayTwo, spread, walkable, type BusDay, type ReachIndex } from "@/lib/busDay";
import { stopsNear } from "@/lib/direct";
import { km, taxiRange, walkMinutes } from "@/lib/geo";
import { loadStops } from "@/lib/here";
import { spanText, todayHours } from "@/lib/openNow";
import { BUDGET, dur, eligible, hhmm, rng, score, visit, why, type Choice, type PlanPlace, type Season } from "@/lib/planner";
import type { LL } from "@/lib/types";

const files = new Map<string, Promise<StopTimes | null>>();
const stopFile = (id: string) => {
  if (!files.has(id)) files.set(id, fetch(`/data/bus/${id}.json`).then((r) => (r.ok ? (r.json() as Promise<StopTimes>) : null)).catch(() => null));
  return files.get(id)!;
};
let reachP: Promise<ReachIndex> | null = null;
const loadReach = () => (reachP ??= fetch("/bus-reach.json").then((r) => (r.ok ? (r.json() as Promise<ReachIndex>) : Promise.reject(new Error(String(r.status))))).catch((e) => { reachP = null; throw e; }));

export type BusState = { s: "busy" } | { s: "off" } | { s: "nostop" } | { s: "none"; tomorrow: boolean } | { s: "ok"; days: BusDay[]; tomorrow: boolean; season: Season };
/** After mid-afternoon a day out by bus is tomorrow's plan. */
const LATE = 15 * 60;

/**
 * Days out with one direct bus each way, for the planner's "By bus" switch. Places are ranked by the same
 * rules as a day by car; the routes index says which of them a bus from here reaches, and only then are
 * the timetable files for those stops fetched.
 */
export function useBusDays(on: boolean, all: PlanPlace[] | null, c: Choice, season: Season, from: { ll: LL } | null, seed: number, seen: Set<string>, pin?: string): BusState {
  const [st, setSt] = useState<BusState>({ s: "busy" });
  useEffect(() => {
    if (!on || !all || !from) return;
    let dead = false;
    setSt({ s: "busy" });
    (async () => {
      try {
        const [stops, ix] = await Promise.all([loadStops(), loadReach()]);
        const home = { out: spread(ix, stopsNear(from.ll, stops, 1.0, 60, true)), in: spread(ix, stopsNear(from.ll, stops, 1.0, 60, false)) };
        if (!home.out.length) { if (!dead) setSt({ s: "nostop" }); return; }
        const now = cyClock(), tomorrow = now.mins >= LATE;
        const date = tomorrow ? new Date(Date.parse(`${now.date}T12:00:00Z`) + 86400000).toISOString().slice(0, 10) : now.date;
        const mins = tomorrow ? 9 * 60 : Math.max(now.mins, 7 * 60);
        const s: Season = { ...season, at: new Date(`${date}T07:00:00Z`) };
        const rand = rng(seed * 11 + 3);
        const ranked = all.filter((p) => eligible(p, c, s) && !seen.has(p.i)).map((p) => [km(from.ll, p.ll), p] as const).filter(([d]) => d >= 0.8 && d <= 70)
          // a bus day leads with somewhere you can simply turn up: places that need booking only when the mood asks for them
          .map(([, p]) => [p.i === pin ? 99 : score(p, c, s, from.ll, rand) - (NEEDS_BOOKING.has(p.g) && !(c.mood === "Relax" && p.g === "spa") ? 3 : p.call ? 1.5 : 0), p] as const).sort((a, b) => b[0] - a[0]);
        const cands: { p: PlanPlace; place: { in: ReturnType<typeof stopsNear>; out: ReturnType<typeof stopsNear> } }[] = [];
        for (const [, p] of ranked) {
          const place = { in: stopsNear(p.ll, stops, 0.7, 3, false), out: stopsNear(p.ll, stops, 0.7, 3, true) };
          if (!anyReach(ix, home.out, place.in) || !anyReach(ix, place.out, home.in)) continue;
          cands.push({ p, place });
          if (cands.length >= 10) break;
        }
        const data: Record<string, StopTimes> = {};
        const ids = new Set([...home.out, ...home.in, ...cands.flatMap((x) => [...x.place.in, ...x.place.out])].map((x) => x.id));
        await Promise.all([...ids].map(async (id) => { const f = await stopFile(id); if (f) data[id] = f; }));
        // with half a day or more, a second place on foot from the first, when the buses still work
        const pool = all.filter((p) => eligible(p, c, s) && !seen.has(p.i) && !NEEDS_BOOKING.has(p.g));
        const days = cands.map((x) => {
          const one = busDay(x.p, visit(x.p, s), home, x.place, data, date, mins);
          if (!one || BUDGET[c.time][1] < 2) return one;
          for (const q of walkable(x.p, pool).slice(0, 3)) { const two = busDayTwo(x.p, visit(x.p, s), q, visit(q, s), home, x.place, data, date, mins); if (two && two.home - two.leave <= BUDGET[c.time][0] + 60) return two; }
          return one;
        }).filter((d): d is BusDay => !!d);
        const limit = BUDGET[c.time][0] + 60;
        const fit = days.filter((d) => d.home - d.leave <= limit);
        const list = (fit.length ? fit : [...days].sort((a, b) => a.home - a.leave - (b.home - b.leave))).slice(0, 3);
        if (!dead) setSt(list.length ? { s: "ok", days: list, tomorrow, season: s } : { s: "none", tomorrow });
      } catch { if (!dead) setSt({ s: "off" }); }
    })();
    return () => { dead = true; };
  }, [on, all, c, season, from, seed, seen, pin]);
  return st;
}

const NEEDS_BOOKING = new Set<PlanPlace["g"]>(["spa", "golf", "boat", "adventure", "stars"]);
const rideOf = (d: BusDay["out"]) => d.ride ?? Math.round(km(d.from.ll, d.off.ll) * 2.5);

export function BusDayCard({ st, c, from, eye, onAgain, onShare, shareMsg, children }: { st: Extract<BusState, { s: "ok" }>; c: Choice; from: { n: string; ll: LL }; eye?: string; onAgain: () => void; onShare: () => void; shareMsg: string; children?: React.ReactNode }) {
  const d = st.days[0], p = d.p, x = d.extra, day = st.tomorrow ? "tomorrow" : "today";
  const tags = (q: PlanPlace) => { const o = st.season.at ? todayHours(q.ho, st.season.at) : null; return (
    <div className="dp-tags">
      {q.free ? <span className="dp-tag is-ok">Free to enter</span> : <span className="dp-tag is-ask">Entry: check their page</span>}
      {o?.length ? <span className="dp-tag is-ok">Open {day} {spanText(o)}</span> : q.hrs ? <span className="dp-tag is-ok">Opening hours on its page</span> : !q.free && q.g !== "village" ? <span className="dp-tag is-ask">Check it&apos;s open</span> : null}
      {q.call ? <span className="dp-tag">Call ahead</span> : null}
    </div>); };
  const [lo, hi] = taxiRange(km(from.ll, p.ll));
  // "Poseidonos Ave. - 8th Stop" already says it is a stop
  const stop = (s: { id: string; n: string }) => <><Link prefetch={false} href={`/buses/stop/${s.id}`}>{s.n}</Link>{/stop$/i.test(s.n) ? "" : " stop"}</>;
  return (
    <section className="dp-card" aria-live="polite" aria-label="Your day by bus">
      <p className="dp-eye">{eye ?? `${st.tomorrow ? "Tomorrow" : "Today"} by bus, from ${from.n}`}</p>
      <h2 className="dp-title">{x ? `${p.n}, then ${x.p.n}` : p.n}</h2>
      <p className="dp-meta"><span><b>{dur(d.home - d.leave)}</b> door to door</span><span><b>{dur(d.stay)}</b> there</span><span>One direct bus each way</span></p>
      <ol className="dp-tl">
        <li className="is-move"><time>{hhmm(d.leave)}</time><div className="dp-body">Leave {from.n}. About {walkMinutes(d.out.from.d)} min on foot to the {stop(d.out.from)} (estimate)</div></li>
        <li className="is-move"><time>{hhmm(d.out.at)}</time><div className="dp-body"><b>Bus {d.out.route}</b> towards {d.out.to}. About {rideOf(d.out)} min, get off at {stop(d.out.off)}</div></li>
        <li>
          <time>{hhmm(d.arrive)}</time>
          <div className="dp-body">
            <Link prefetch={false} className="dp-name" href={p.h}>{p.n}</Link>
            <p className="dp-sub">{[p.t, `${dur(x ? x.at - x.walk - d.arrive : d.stay)} here`].filter(Boolean).join(" · ")}</p>
            <p className="dp-sub">{why(p, c, st.season)}</p>
            {tags(p)}
          </div>
        </li>
        {x ? (
          <li>
            <time>{hhmm(x.at)}</time>
            <div className="dp-body">
              <Link prefetch={false} className="dp-name" href={x.p.h}>{x.p.n}</Link>
              <p className="dp-sub">About {x.walk} min on foot from {p.n} (estimate) · {dur(x.stay)} here</p>
              <p className="dp-sub">{why(x.p, c, st.season)}</p>
              {tags(x.p)}
            </div>
          </li>
        ) : null}
        <li className="is-move"><time>{hhmm(d.walkBack)}</time><div className="dp-body">Walk to the {stop(d.ret.from)}, about {walkMinutes(d.ret.from.d)} min (estimate)</div></li>
        <li className="is-move"><time>{hhmm(d.ret.at)}</time><div className="dp-body"><b>Bus {d.ret.route}</b> towards {d.ret.to}. Get off at {stop(d.ret.off)}</div></li>
        <li className="is-move"><time>{hhmm(d.home)}</time><div className="dp-body">Back at {from.n}</div></li>
      </ol>
      <p className="dp-note is-season">The last direct bus back {day} leaves {d.last.from.n} at <b>{hhmm(d.last.at)}</b> (bus {d.last.route}). Miss it and a taxi is about €{lo}–{hi} (estimate){d.next ? `; the first bus the next morning is at ${hhmm(d.next.at)}` : ""}.</p>
      <div className="dp-acts">
        <button type="button" className="btn btn-primary" onClick={onAgain}>Another idea</button>
        <button type="button" className="btn btn-ghost" onClick={onShare}>{shareMsg || "Send this day"}</button>
      </div>
      {st.days.slice(1).map((x) => (
        <details key={x.p.i} className="dp-alt">
          <summary><b>Or: {x.p.n}{x.extra ? `, then ${x.extra.p.n}` : ""}</b><span>{dur(x.home - x.leave)}</span></summary>
          <ul>
            <li><Link prefetch={false} href={x.p.h}>{x.p.n}</Link><span> · {why(x.p, c, st.season)}</span></li>
            <li>Bus {x.out.route} at {hhmm(x.out.at)} from {x.out.from.n}, back on bus {x.ret.route} at {hhmm(x.ret.at)}. Last one back {hhmm(x.last.at)}</li>
          </ul>
        </details>
      ))}
      {children}
      <p className="dp-note">Bus times come from the official timetables for {day} and are worked out on your phone. Buses can run late, so open the stop for live times before you set off. Only direct buses are used, and only days with a bus home after the visit. Walks are estimates. We never call a place free unless entry is free by nature or an official page says so.</p>
    </section>
  );
}
