"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { openAphrodite } from "./Ask";
import { useBase } from "@/lib/store";
import { BUDGET, DEFAULT_CHOICE, MOOD, RESORTS, TIME, TOWNS, WHO, dur, hhmm, makePlan, seasonOf, swapStop, timeline, visit, why, type Choice, type Plan, type PlanPlace } from "@/lib/planner";
import type { LL } from "@/lib/types";

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };
const KEY = "wlc-plan-v1";
/** The month in Cyprus, whatever the phone's own clock zone. */
const cyMonth = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Nicosia", month: "numeric" }).format(new Date()));

let dataP: Promise<PlanPlace[]> | null = null;
const load = () => (dataP ??= fetch("/planner.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).catch((e) => { dataP = null; throw e; }));

function Stop({ p, c, season, driveMin, at, onSwap }: { p: PlanPlace; c: Choice; season: ReturnType<typeof seasonOf>; driveMin: number; at: number; onSwap: () => void }) {
  return (
    <li>
      <time>{hhmm(at)}</time>
      <div className="dp-body">
        <Link prefetch={false} className="dp-name" href={p.h}>{p.n}</Link>
        <p className="dp-sub">{[p.t, `about ${dur(driveMin)} by car`, `stay ${dur(visit(p, season))}`].filter(Boolean).join(" · ")}</p>
        <p className="dp-sub">{why(p, c, season)}</p>
        <div className="dp-tags">
          {p.free ? <span className="dp-tag is-ok">Free to enter</span> : <span className="dp-tag is-ask">Entry: check their page</span>}
          {p.hrs ? <span className="dp-tag is-ok">Opening hours on its page</span> : !p.free && p.g !== "village" ? <span className="dp-tag is-ask">Check it&apos;s open</span> : null}
          {p.call ? <span className="dp-tag">Call ahead</span> : null}
        </div>
        <button type="button" className="dp-swap" onClick={onSwap}>Swap this stop</button>
      </div>
    </li>
  );
}

/**
 * Design B, "one card": a day already planned from where you are staying, with who, mood and time as
 * switches above it. Every tap re-plans on the phone; nothing is sent anywhere.
 */
export function DayPlanner() {
  const base = useBase();
  const [all, setAll] = useState<PlanPlace[] | null | "off">(null);
  const [c, setC] = useState<Choice>(DEFAULT_CHOICE);
  const [town, setTown] = useState("");
  const [seed, setSeed] = useState(1);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [edits, setEdits] = useState<Record<number, PlanPlace>>({});
  const [month, setMonth] = useState<number | null>(null);
  const first = useRef(true);

  useEffect(() => { load().then(setAll).catch(() => setAll("off")); setMonth(cyMonth()); }, []);
  // remember the choices on this phone, so tomorrow starts where today left off
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s?.c) setC({ ...DEFAULT_CHOICE, ...s.c, rain: false }); if (s?.town) setTown(s.town); } catch {} }, []);
  useEffect(() => { if (first.current) { first.current = false; return; } try { localStorage.setItem(KEY, JSON.stringify({ c, town })); } catch {} }, [c, town]);

  const from: { n: string; ll: LL; d?: string } | null = useMemo(() => {
    const tw = TOWNS.find((x) => x.n === town);
    if (tw) return tw;
    if (base) return { n: base.n, ll: base.ll, d: base.area };
    return null;
  }, [base, town]);
  const season = useMemo(() => seasonOf(month ?? 6), [month]);

  const plans = useMemo(() => {
    if (!all || all === "off" || !from || month === null) return [];
    const out: Plan[] = [], avoid = new Set(seen);
    for (let k = 0; k < 3; k++) { const p = makePlan(all, c, season, from.ll, seed * 7 + k * 13, avoid); if (!p) break; out.push(p); p.stops.forEach((x) => avoid.add(x.i)); }
    return out;
  }, [all, c, season, from, seed, seen, month]);
  // "Another idea" never repeats a place; when nothing is left, the round starts again
  useEffect(() => { if (all && all !== "off" && from && !plans.length && seen.size) setSeen(new Set()); }, [all, from, plans, seen]);

  const lead: Plan | null = plans[0] ? { stops: plans[0].stops.map((p, i) => edits[i] ?? p) } : null;
  const set = <K extends keyof Choice>(k: K, v: Choice[K]) => { setC((x) => ({ ...x, [k]: v })); setSeed(1); setSeen(new Set()); setEdits({}); t("Day plan", { change: `${k}:${String(v)}` }); };
  const again = () => { if (lead) setSeen((s) => new Set([...s, ...lead.stops.map((x) => x.i)])); setSeed((n) => n + 1); setEdits({}); t("Day plan", { change: "another" }); };
  const swap = (i: number) => {
    if (!lead || !all || all === "off" || !from) return;
    const used = new Set([...seen, ...plans.flatMap((p) => p.stops.map((x) => x.i)), ...Object.values(edits).map((x) => x.i)]);
    const next = swapStop(all, lead, i, c, season, from.ll, seed + i + lead.stops[i].n.length, used);
    if (next) { setEdits((e) => ({ ...e, [i]: next })); t("Day plan", { change: "swap" }); }
  };

  const chips = <T extends string>(list: readonly T[], cur: T, on: (v: T) => void) => list.map((x) => <button key={x} type="button" className="dp-chip" aria-pressed={cur === x} onClick={() => on(x)}>{x}</button>);
  const tl = lead && from ? timeline(lead, season, from.ll, from.n) : null;
  const resortBase = !!from?.d && RESORTS.has(from.d) && !season.resortsOpen;
  const title = lead ? (lead.stops.length === 1 ? lead.stops[0].n : lead.stops.length === 2 ? `${lead.stops[0].n}, then ${lead.stops[1].n}` : `${lead.stops[0].n}, ${lead.stops[1].n} and ${lead.stops[2].n}`) : "";

  return (
    <div className="dp">
      <div className="dp-from">
        <label>From{" "}
          <select value={town || (base ? "" : "")} onChange={(e) => { setTown(e.target.value); setSeed(1); setSeen(new Set()); setEdits({}); }}>
            {base ? <option value="">{base.n}</option> : <option value="">Choose a town</option>}
            {TOWNS.map((x) => <option key={x.n} value={x.n}>{x.n}</option>)}
          </select>
        </label>
        {!base ? <Link href="/around" className="dp-hotel">Or set my hotel</Link> : null}
      </div>
      <div className="dp-row">{chips(WHO, c.who, (v) => set("who", v))}</div>
      <div className="dp-row">{chips(MOOD, c.mood, (v) => set("mood", v))}</div>
      <div className="dp-row">
        {chips(TIME, c.time, (v) => set("time", v))}
        <button type="button" className="dp-chip" aria-pressed={c.free} onClick={() => set("free", !c.free)}>Free only</button>
        <button type="button" className="dp-chip" aria-pressed={c.rain} onClick={() => set("rain", !c.rain)}>It&apos;s raining</button>
      </div>

      {all === "off" ? <p className="dp-empty">The planner isn&apos;t loading right now. Check your connection and try again.</p>
        : !from ? <p className="dp-empty">Choose a town above, or set your hotel, and a day appears here.</p>
        : !all || month === null ? <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>
        : !lead || !tl ? <p className="dp-empty">Nothing fits all of that from {from.n}{c.free ? ", free" : ""}{c.rain ? ", indoors" : ""}. Try more time, or switch one choice off.</p>
        : (
          <section className="dp-card" aria-live="polite" aria-label="Your day">
            <p className="dp-eye">Today, from {from.n}</p>
            <h2 className="dp-title">{title}</h2>
            <p className="dp-meta"><span><b>{dur(tl.total)}</b> door to door</span><span><b>{dur(tl.travel)}</b> of it driving</span><span>{lead.stops.every((p) => p.free) ? <><b>Free</b> to enter. Parking, sunbeds and food can cost</> : <><b>Entry</b> to check</>}</span></p>
            {resortBase ? <p className="dp-note is-season">Most places in Protaras and Ayia Napa are closed until April. Until then we only suggest what is open-air there: beaches, trails and open sights. For museums and days out, try a full day and we look further afield.</p> : null}
            <ol className="dp-tl">
              {tl.rows.map((r, n) => r.p
                ? <Stop key={r.p.i} p={r.p} c={c} season={season} driveMin={r.drive ?? 0} at={r.at} onSwap={() => swap(r.i ?? 0)} />
                : <li key={`m${n}`} className="is-move"><time>{hhmm(r.at)}</time><div className="dp-body">{r.text}</div></li>)}
            </ol>
            <div className="dp-acts">
              <button type="button" className="btn btn-primary" onClick={again}>Another idea</button>
              {c.time !== "2 hours" ? <button type="button" className="btn btn-ghost" onClick={() => set("time", c.time === "Full day" ? "Half day" : "2 hours")}>Make it shorter</button> : null}
            </div>
            {plans.slice(1).map((p, k) => (
              <details key={k} className="dp-alt">
                <summary><b>Or: {p.stops.map((x) => x.n).join(", then ")}</b><span>{dur(timeline(p, season, from.ll, from.n).total)}</span></summary>
                <ul>{p.stops.map((x) => <li key={x.i}><Link prefetch={false} href={x.h}>{x.n}</Link><span> · {why(x, c, season)}</span></li>)}</ul>
              </details>
            ))}
            <button type="button" className="ans-ask" onClick={() => openAphrodite(`I'm thinking of ${title} today from ${from.n}. What should I know?`)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/aphrodite-96.webp" alt="" width={22} height={22} />
              Ask Aphrodite about this day
            </button>
            <p className="dp-note">Planned on your phone from our own records, by rules, the same way every time. Drives and visit times are estimates ({BUDGET[c.time][1]} stop{BUDGET[c.time][1] > 1 ? "s" : ""} at most for {c.time.toLowerCase()}). We never call something free unless we know it is.</p>
          </section>
        )}
    </div>
  );
}
