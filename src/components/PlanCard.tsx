"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import { useBase } from "@/lib/store";
import { DEFAULT_CHOICE, TOWNS, dur, makePlan, savedStart, seasonOf, timeline, type Choice, type PlanPlace, type PlanTown } from "@/lib/planner";
import type { LL } from "@/lib/types";
import { cyClock } from "@/lib/busTimes";
import { isEvening } from "@/lib/tonight";
import { cyTime, sunTimes } from "@/lib/weather";

const KEY = "wlc-plan-v1";
const cyMonth = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Nicosia", month: "numeric" }).format(new Date()));
let dataP: Promise<PlanPlace[]> | null = null;
const load = () => (dataP ??= fetch("/planner.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).catch((e) => { dataP = null; throw e; }));

/**
 * The day planner's front door (top of Explore, and in search): today's plan already on the card, from the
 * hotel or town this phone last used, with one tap to open and change it. With nowhere set, it asks where.
 * The card keeps one height in every state, so nothing below it moves.
 */
export function PlanCard({ where }: { where: string }) {
  const base = useBase();
  const [all, setAll] = useState<PlanPlace[] | null>(null);
  const [saved, setSaved] = useState<{ c: Choice; town: string; at?: PlanTown } | null>(null);
  const [ready, setReady] = useState(false);
  /** from four o'clock the card is about this evening */
  const [night, setNight] = useState(false);
  useEffect(() => {
    let s: { c?: Partial<Choice>; town?: string; at?: PlanTown } | null = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    setSaved({ c: { ...DEFAULT_CHOICE, ...(s?.c ?? {}), rain: false }, town: s?.town ?? "", at: savedStart(s) ?? undefined });
    setNight(isEvening(cyClock().mins));
    setReady(true);
    load().then(setAll).catch(() => setAll([]));
  }, []);

  const from: { n: string; ll: LL } | null = useMemo(() => {
    const tw = savedStart(saved);
    return tw ?? (base ? { n: base.n, ll: base.ll } : null);
  }, [base, saved]);
  const out = useMemo(() => {
    if (!all || !saved || !from || saved.c.bus) return null; // a day by bus needs the timetables: the planner page works it out
    const season = { ...seasonOf(cyMonth()), at: new Date() };
    const plan = makePlan(all, saved.c, season, from.ll, 7, new Set());
    return plan ? { plan, total: timeline(plan, season, from.ll, from.n).total } : null;
  }, [all, saved, from]);
  const pick = (n: string) => { try { localStorage.setItem(KEY, JSON.stringify({ c: saved?.c ?? DEFAULT_CHOICE, town: n })); } catch {} try { track("Day plan", { change: `start:${where}` }); } catch {} };
  const go = () => { try { track("Day plan", { change: `open:${where}` }); } catch {} };

  const names = out?.plan.stops.map((p) => p.n) ?? [];
  const title = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]}, then ${names[1]}` : names.length === 3 ? `${names[0]}, ${names[1]} and ${names[2]}` : "";
  return (
    <section className={`pc${ready && night && from ? " is-night" : ""}`} aria-labelledby="h-pc">
      <p className="pc-eye">{night ? "What shall we do tonight?" : "What shall we do today?"}</p>
      {!ready || (from && !all) ? <div className="pc-ghost" aria-busy="true"><span /><span /></div>
        : !from ? (
          <>
            <h2 id="h-pc" className="pc-title">Where are you staying?</h2>
            <p className="pc-sub">Pick a town and a day is planned for you, with the drives and what&apos;s free.</p>
            <div className="pc-towns"><Link href="/today?from=here" className="pc-town is-here" onClick={go}>Use my location</Link>{TOWNS.map((x) => <Link key={x.n} href="/today" className="pc-town" onClick={() => pick(x.n)}>{x.n}</Link>)}<Link href="/today" className="pc-town is-more" onClick={go}>More towns</Link></div>
          </>
        ) : night ? (
          <>
            <h2 id="h-pc" className="pc-title">Tonight from {from.n}</h2>
            <p className="pc-sub">Sunset at {cyTime(sunTimes(new Date(), from.ll).set)} · somewhere to eat nearby and the way home.</p>
            <Link href="/today?when=tonight" className="btn btn-primary pc-go" onClick={go}>See tonight</Link>
          </>
        ) : !out ? (
          <>
            <h2 id="h-pc" className="pc-title">Plan a day from {from.n}</h2>
            <p className="pc-sub">{saved?.c.bus ? "By bus, with the bus there and the last one back." : "Tell us who\u2019s coming and how long you have."}</p>
            <Link href="/today" className="btn btn-primary pc-go" onClick={go}>Plan my day</Link>
          </>
        ) : (
          <>
            <h2 id="h-pc" className="pc-title">{title}</h2>
            <p className="pc-sub">From {from.n} · {dur(out.total)} door to door · {saved?.c.who.toLowerCase()}, {saved?.c.time.toLowerCase()}</p>
            <Link href="/today" className="btn btn-primary pc-go" onClick={go}>See the day, or change it</Link>
          </>
        )}
    </section>
  );
}
