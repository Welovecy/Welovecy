"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { openAphrodite } from "./Ask";
import { useBase } from "@/lib/store";
import { BUDGET, DEFAULT_CHOICE, MOOD, RESORTS, TIME, TOWNS, WHO, dur, eligible, hhmm, makePlan, readShare, savedStart, seasonOf, shareQuery, swapStop, timeline, visit, why, type Choice, type Plan, type PlanPlace, type PlanTown } from "@/lib/planner";
import { loadHere, locate, saveHere, whereIs } from "@/lib/here";
import { km } from "@/lib/geo";
import { spanText, todayHours } from "@/lib/openNow";
import { shareUrl } from "@/lib/share";
import { symbolInfo, type Now } from "@/lib/weather";
import { cyClock } from "@/lib/busTimes";
import { BusDayCard, useBusDays } from "./BusDayCard";
import { TonightCard } from "./TonightCard";
import { isEvening } from "@/lib/tonight";

import { setDay, useDay } from "@/lib/dayStore";
const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };
const KEY = "wlc-plan-v1";
/** The month in Cyprus, whatever the phone's own clock zone. */
const cyMonth = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Nicosia", month: "numeric" }).format(new Date()));

let dataP: Promise<PlanPlace[]> | null = null;
let townsP: Promise<PlanTown[]> | null = null;
const loadTowns = () => (townsP ??= fetch("/plan-towns.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).catch((e) => { townsP = null; throw e; }));
const load = () => (dataP ??= fetch("/planner.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).catch((e) => { dataP = null; throw e; }));

function Stop({ p, c, season, driveMin, at, onSwap }: { p: PlanPlace; c: Choice; season: ReturnType<typeof seasonOf>; driveMin: number; at: number; onSwap: () => void }) {
  const open = season.at ? todayHours(p.ho, season.at) : null;
  return (
    <li>
      <time>{hhmm(at)}</time>
      <div className="dp-body">
        <Link prefetch={false} className="dp-name" href={p.h}>{p.n}</Link>
        <p className="dp-sub">{[p.t, `about ${dur(driveMin)} by car`, `stay ${dur(visit(p, season))}`].filter(Boolean).join(" · ")}</p>
        <p className="dp-sub">{why(p, c, season)}</p>
        <div className="dp-tags">
          {p.free ? <span className="dp-tag is-ok">Free to enter</span> : <span className="dp-tag is-ask">Entry: check their page</span>}
          {open?.length ? <span className="dp-tag is-ok">Open today {spanText(open)}</span> : p.hrs ? <span className="dp-tag is-ok">Opening hours on its page</span> : !p.free && p.g !== "village" ? <span className="dp-tag is-ask">Check it&apos;s open</span> : null}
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
  /** the centre of a chosen town outside the main eight (from our list, kept on this phone) */
  const [at, setAt] = useState<PlanTown | null>(null);
  const [more, setMore] = useState<PlanTown[]>([]);
  /** where the phone is, for this visit only: used to plan, never kept */
  const [spot, setSpot] = useState<PlanTown | null>(null);
  const [finding, setFinding] = useState<"" | "busy" | "no" | "far">("");
  const [seed, setSeed] = useState(1);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [edits, setEdits] = useState<Record<number, PlanPlace>>({});
  const [month, setMonth] = useState<number | null>(null);
  const first = useRef(true);
  /** a day someone sent as a link: shown as it was sent until the first change */
  const [shared, setShared] = useState<string[] | null>(null);
  /** a day of one's own (from Saved or "Add to my day"), not one someone sent */
  const [mine, setMine] = useState(false);
  const kept = useDay();
  const [shareMsg, setShareMsg] = useState("");
  /** today's forecast for the area the day starts from */
  const [wx, setWx] = useState<{ d: string; label: string; hi: number; wet: boolean } | null>(null);
  const [autoRain, setAutoRain] = useState(false);
  const rainTouched = useRef(false);
  /** a day out, or this evening: the evening leads from four o'clock, and either is one tap away */
  const [mode, setMode] = useState<"day" | "tonight" | null>(null);
  /** the choices stay on one line until asked for, so the day itself is the first thing on the screen */
  const [tune, setTune] = useState(false);
  useEffect(() => { if (mode) window.dispatchEvent(new CustomEvent("wlc-plan-mode", { detail: mode })); }, [mode]);

  useEffect(() => { load().then(setAll).catch(() => setAll("off")); loadTowns().then(setMore).catch(() => {}); setMonth(cyMonth()); }, []);
  // remember the choices on this phone, so tomorrow starts where today left off
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s?.c) setC({ ...DEFAULT_CHOICE, ...s.c, rain: false }); if (s?.town) { setTown(s.town); setAt(savedStart(s)); } } catch {}
    // a shared day wins over what this phone remembers, and is not saved over it
    const sh = readShare(window.location.search);
    const q = new URLSearchParams(window.location.search);
    setMode(sh ? "day" : q.get("when") === "tonight" || (q.get("when") !== "day" && isEvening(cyClock().mins)) ? "tonight" : "day");
    if (!sh && q.get("when") === "tonight" && q.get("f")) { setTown(q.get("f")!.slice(0, 40)); setAt(null); }
    if (sh && q.get("mine") === "1") setMine(true);
    if (sh) { setShared(sh.ids); setC((x) => ({ ...x, ...sh.c, free: false, rain: false })); if (sh.town) { setTown(sh.town); setAt(null); } rainTouched.current = true; t("Day plan", { change: "opened link" }); }
  }, []);
  useEffect(() => { if (first.current) { first.current = false; return; } if (shared) return; try { localStorage.setItem(KEY, JSON.stringify(at && at.n === town ? { c, town, at } : { c, town })); } catch {} }, [c, town, at, shared]);

  const from: { n: string; ll: PlanTown["ll"]; d?: string } | null = useMemo(() => {
    if (spot) return spot;
    const tw = TOWNS.find((x) => x.n === town) ?? more.find((x) => x.n === town) ?? (at?.n === town ? at : null);
    if (tw) return tw;
    if (base) return { n: base.n, ll: base.ll, d: base.area };
    return null;
  }, [base, town, at, more, spot]);
  const season = useMemo(() => ({ ...seasonOf(month ?? 6), at: month === null ? undefined : new Date() }), [month]);

  const plans = useMemo(() => {
    if (!all || all === "off" || !from || month === null) return [];
    const out: Plan[] = [], avoid = new Set(seen);
    for (let k = 0; k < 3; k++) { const p = makePlan(all, c, season, from.ll, seed * 7 + k * 13, avoid); if (!p) break; out.push(p); p.stops.forEach((x) => avoid.add(x.i)); }
    return out;
  }, [all, c, season, from, seed, seen, month]);
  // "Another idea" never repeats a place; when nothing is left, the round starts again
  useEffect(() => { if (all && all !== "off" && from && !plans.length && seen.size) setSeen(new Set()); }, [all, from, plans, seen]);

  const sent = useMemo(() => (shared && all && all !== "off" ? shared.map((id) => all.find((p) => p.i === id)).filter((p): p is PlanPlace => !!p) : []), [shared, all]);
  const base0: Plan | null = sent.length && !c.bus ? { stops: sent } : plans[0] ?? null;
  const lead: Plan | null = base0 ? { stops: base0.stops.map((p, i) => edits[i] ?? p) } : null;
  const bus = useBusDays(!!c.bus && month !== null, all && all !== "off" ? all : null, c, season, from, seed, seen, shared?.[0]);
  const set = <K extends keyof Choice>(k: K, v: Choice[K]) => { if (k === "rain") { rainTouched.current = true; setAutoRain(false); } setShared(null); setC((x) => ({ ...x, [k]: v })); setSeed(1); setSeen(new Set()); setEdits({}); t("Day plan", { change: `${k}:${String(v)}` }); };
  const again = () => {
    const now = c.bus ? (bus.s === "ok" ? [bus.days[0].p.i, ...(bus.days[0].extra ? [bus.days[0].extra.p.i] : [])] : []) : lead ? lead.stops.map((x) => x.i) : [];
    setShared(null); setSeen((s) => new Set([...s, ...now])); setSeed((n) => n + 1); setEdits({}); t("Day plan", { change: "another" });
  };
  // by bus, when every idea has been seen, the round starts again
  useEffect(() => { if (c.bus && bus.s === "none" && seen.size) setSeen(new Set()); }, [c.bus, bus, seen]);

  // today's forecast for the area: a wet day plans itself indoors, unless they have already chosen
  useEffect(() => {
    const d = from?.d;
    if (!d) { setWx(null); return; }
    let dead = false;
    fetch(`/api/weather/${d}`).then((r) => (r.ok ? (r.json() as Promise<Now>) : null)).then((w) => {
      const day = w?.days?.find((x) => x.date === cyClock().date);
      if (dead || !day) return;
      const wet = day.rain >= 3 && /rain|sleet|snow|thunder/.test(day.sym);
      setWx({ d, label: symbolInfo(day.sym.replace(/_night$/, "_day")).label, hi: Math.round(day.hi), wet });
      if (wet && !rainTouched.current) { setC((x) => (x.rain ? x : { ...x, rain: true })); setAutoRain(true); setSeed(1); setSeen(new Set()); setEdits({}); t("Day plan", { change: "rain:forecast" }); }
    }).catch(() => {});
    return () => { dead = true; };
  }, [from?.d]);

  /** Send the day as a link: the places, the town it starts from and the choices. Never a position or a hotel. */
  const shareNight = async () => {
    if (!from) return;
    const list = [...TOWNS, ...more];
    const start = list.find((x) => x.n === town)?.n ?? list.map((x) => [km(from.ll, x.ll), x.n] as const).sort((a, b) => a[0] - b[0])[0]?.[1] ?? "";
    const url = shareUrl(`${window.location.origin}/today?when=tonight&f=${encodeURIComponent(start)}`, "plan");
    const text = `Tonight in ${start || "Cyprus"}: sunset, somewhere to eat nearby and the way home.`;
    try {
      t("Tonight", { change: `share:${"share" in navigator ? "sheet" : "copy"}` });
      if (navigator.share) { await navigator.share({ title: "What shall we do tonight?", text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg("Link copied");
    } catch { setShareMsg(""); }
    setTimeout(() => setShareMsg(""), 1800);
  };
  const share = async () => {
    const ids = c.bus ? (bus.s === "ok" ? [bus.days[0].p.i, ...(bus.days[0].extra ? [bus.days[0].extra.p.i] : [])] : []) : lead ? lead.stops.map((x) => x.i) : [];
    if (!ids.length || !from) return;
    const list = [...TOWNS, ...more];
    const start = list.find((x) => x.n === town)?.n ?? list.map((x) => [km(from.ll, x.ll), x.n] as const).sort((a, b) => a[0] - b[0])[0]?.[1] ?? "";
    const url = shareUrl(`${window.location.origin}/today?${shareQuery(ids, start, c)}`, "plan");
    const names = ids.map((id) => (all && all !== "off" ? all.find((p) => p.i === id)?.n : "") ?? "").filter(Boolean);
    const text = `A day in Cyprus: ${names.join(", then ")}${c.bus ? ", by bus" : ""}.`;
    try {
      t("Day plan", { change: `share:${"share" in navigator ? "sheet" : "copy"}` });
      if (navigator.share) { await navigator.share({ title: "What shall we do today?", text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg("Link copied");
    } catch { setShareMsg(""); }
    setTimeout(() => setShareMsg(""), 1800);
  };
  const swap = (i: number) => {
    if (!lead || !all || all === "off" || !from) return;
    const used = new Set([...seen, ...plans.flatMap((p) => p.stops.map((x) => x.i)), ...Object.values(edits).map((x) => x.i)]);
    const next = swapStop(all, lead, i, c, season, from.ll, seed + i + lead.stops[i].n.length, used);
    if (next) { setEdits((e) => ({ ...e, [i]: next })); t("Day plan", { change: "swap" }); }
  };

  const fresh = () => { setShared(null); setSeed(1); setSeen(new Set()); setEdits({}); };
  const choose = (n: string) => { setSpot(null); setFinding(""); setTown(n); setAt(more.find((x) => x.n === n) ?? null); fresh(); if (n) t("Day plan", { change: "town" }); };
  /** Plan from where the phone is. Worked out here from our own index; only the town's name and centre are remembered. */
  const useHere = async () => {
    setFinding("busy");
    const ll = await locate();
    if (!ll) { setFinding("no"); t("Day plan", { change: "here:refused" }); return; }
    try {
      const h = whereIs(ll, await loadHere());
      if (h.far || !h.town) { setFinding("far"); t("Day plan", { change: "here:far" }); return; }
      saveHere(ll);
      const list = [...TOWNS, ...(await loadTowns().catch(() => more))];
      const known = list.find((x) => x.n === h.town) ?? list.map((x) => [km(ll, x.ll), x] as const).filter(([d]) => d <= 6).sort((a, b) => a[0] - b[0])[0]?.[1];
      setSpot({ n: `where you are (${h.town})`, ll, d: h.area ?? known?.d ?? "" });
      setTown(known?.n ?? ""); setAt(known && !TOWNS.includes(known) ? known : null);
      setFinding(""); fresh(); t("Day plan", { change: "here" });
    } catch { setFinding("no"); }
  };

  // the Explore card's "Use my location" lands here and carries on
  const asked = useRef(false);
  useEffect(() => { if (!asked.current && new URLSearchParams(window.location.search).get("from") === "here") { asked.current = true; void useHere(); } });

  const chips = <T extends string>(list: readonly T[], cur: T, on: (v: T) => void) => list.map((x) => <button key={x} type="button" className="dp-chip" aria-pressed={cur === x} onClick={() => on(x)}>{x}</button>);
  const tl = lead && from ? timeline(lead, season, from.ll, from.n) : null;
  const resortBase = !!from?.d && RESORTS.has(from.d) && !season.resortsOpen;
  const title = lead ? (lead.stops.length === 1 ? lead.stops[0].n : lead.stops.length === 2 ? `${lead.stops[0].n}, then ${lead.stops[1].n}` : `${lead.stops[0].n}, ${lead.stops[1].n} and ${lead.stops[2].n}`) : "";

  return (
    <div className="dp">
      <div className="dp-from">
        <label>From{" "}
          <select value={spot ? "@here" : town} onChange={(e) => choose(e.target.value)}>
            {spot ? <option value="@here">{spot.n.replace(/^w/, "W")}</option> : null}
            {base ? <option value="">{base.n}</option> : <option value="">Choose a town</option>}
            <optgroup label="Main towns">{TOWNS.map((x) => <option key={x.n} value={x.n}>{x.n}</option>)}</optgroup>
            {more.length ? <optgroup label="More towns and villages">{more.map((x) => <option key={x.n} value={x.n}>{x.n}</option>)}</optgroup>
              : at && at.n === town ? <option value={at.n}>{at.n}</option> : null}
          </select>
        </label>
        <button type="button" className="dp-here" onClick={useHere} disabled={finding === "busy"} aria-pressed={!!spot}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
          {finding === "busy" ? "Finding you…" : "Use my location"}
        </button>
      </div>
      <p className="dp-fromnote" role="status">
        {finding === "no" ? "We couldn\u2019t get your location. Allow it in your phone\u2019s settings, or choose a town."
          : finding === "far" ? "You look to be outside the areas we cover. Choose a town instead."
          : spot ? "Worked out on your phone. Your location is never sent to us."
          : !base ? <Link href="/around" className="dp-hotel">Or set my hotel</Link> : "\u00a0"}
      </p>
      <div className="dp-mode" role="group" aria-label="Plan a day out or this evening">
        <button type="button" aria-pressed={mode === "day"} onClick={() => { setMode("day"); t("Tonight", { change: "to day" }); }}>A day out</button>
        <button type="button" aria-pressed={mode === "tonight"} onClick={() => { setMode("tonight"); t("Tonight", { change: "to tonight" }); }}>Tonight</button>
      </div>
      {mode === null ? <div className="dp-hold" aria-hidden="true" /> : mode === "tonight" ? (
        !from ? <p className="dp-empty">Use your location, choose a town or set your hotel, and your evening appears here.</p>
          : all === "off" ? <p className="dp-empty">The planner isn&apos;t loading right now. Check your connection and try again.</p>
          : !all || month === null ? <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>
          : <TonightCard key={`${from.ll[0]},${from.ll[1]}`} from={from} pool={all} season={season} onShare={shareNight} shareMsg={shareMsg} />
      ) : <>
      <button type="button" className="dp-tune" aria-expanded={tune} onClick={() => { setTune((x) => !x); t("Day plan", { change: tune ? "choices:close" : "choices:open" }); }}>
        <span>{[c.who, c.mood, c.time, c.free ? "Free only" : "", c.rain ? "Indoors" : "", c.bus ? "By bus" : ""].filter(Boolean).join(" · ")}</span>
        <b>{tune ? "Done" : "Change"}</b>
      </button>
      {tune ? <>
      <div className="dp-row">{chips(WHO, c.who, (v) => set("who", v))}</div>
      <div className="dp-row">{chips(MOOD, c.mood, (v) => set("mood", v))}</div>
      <div className="dp-row">
        {chips(TIME, c.time, (v) => set("time", v))}
        <button type="button" className="dp-chip" aria-pressed={c.free} onClick={() => set("free", !c.free)}>Free only</button>
        <button type="button" className="dp-chip" aria-pressed={c.rain} onClick={() => set("rain", !c.rain)}>It&apos;s raining</button>
        <button type="button" className="dp-chip" aria-pressed={!!c.bus} onClick={() => set("bus", !c.bus)}>By bus</button>
      </div>
      </> : null}
      <p className="dp-wx" role="status">
        {wx && wx.d === from?.d ? (autoRain && c.rain
          ? <>Rain is forecast today, so this is an indoor day. <button type="button" onClick={() => set("rain", false)}>Plan outdoors anyway</button> <span className="dp-wxsrc">MET Norway</span></>
          : <>{wx.label} today, up to {wx.hi}°.{wx.wet && !c.rain ? <> <button type="button" onClick={() => set("rain", true)}>Plan it indoors</button></> : null} <span className="dp-wxsrc">MET Norway</span></>) : "\u00a0"}
      </p>

      {all === "off" ? <p className="dp-empty">The planner isn&apos;t loading right now. Check your connection and try again.</p>
        : !from ? <p className="dp-empty">Use your location, choose a town or set your hotel, and a day appears here.</p>
        : !all || month === null ? <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>
        : c.bus ? (
          bus.s === "busy" ? <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>
          : bus.s === "off" ? <p className="dp-empty">The bus timetables aren&apos;t loading right now. Check your connection, or switch By bus off.</p>
          : bus.s === "nostop" ? <p className="dp-empty">There is no bus stop within about a kilometre of {from.n}. Try Use my location, or switch By bus off.</p>
          : bus.s === "none" ? <p className="dp-empty">Nothing that fits has a direct bus there and back from {from.n} {bus.tomorrow ? "tomorrow" : "today"}. Try a different mood or more time, or switch By bus off.</p>
          : <BusDayCard st={bus} c={c} from={from} eye={shared && bus.days[0].p.i === shared[0] ? `A day by bus from ${from.n}, sent to you` : undefined} onAgain={again} onShare={share} shareMsg={shareMsg}>
              <button type="button" className="ans-ask" onClick={() => openAphrodite(`I'm thinking of going to ${bus.days[0].p.n}${bus.days[0].extra ? ` and ${bus.days[0].extra.p.n}` : ""} by bus from ${from.n}. What should I know?`)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/aphrodite-96.webp" alt="" width={22} height={22} />
                Ask Aphrodite about this day
              </button>
            </BusDayCard>
        )
        : !lead || !tl ? <p className="dp-empty">Nothing fits all of that from {from.n}{c.free ? ", free" : ""}{c.rain ? ", indoors" : ""}. Try more time, or switch one choice off.</p>
        : (
          <section className="dp-card" aria-live="polite" aria-label="Your day">
            <p className="dp-eye">{sent.length ? (mine ? `Your day, from ${from.n}` : `A day from ${from.n}, sent to you`) : `Today, from ${from.n}`}</p>
            <h2 className="dp-title">{title}</h2>
            <p className="dp-meta"><span><b>{dur(tl.total)}</b> door to door</span><span><b>{dur(tl.travel)}</b> of it driving</span><span>{lead.stops.every((p) => p.free) ? <><b>Free</b> to enter. Parking, sunbeds and food can cost</> : <><b>Entry</b> to check</>}</span></p>
            {resortBase ? <p className="dp-note is-season">Most places in Protaras and Ayia Napa are closed until April. Until then we suggest what is open-air there (beaches, trails, open sights) and the few places whose own hours say they are open today, such as Thalassa Museum in Ayia Napa. For more museums and days out, try a full day and we look further afield.</p> : null}
            {mine && sent.some((p) => !eligible(p, { ...c, free: false, rain: false, mood: "Surprise me" }, season)) ? <p className="dp-note is-season">Check first: {sent.filter((p) => !eligible(p, { ...c, free: false, rain: false, mood: "Surprise me" }, season)).map((p) => p.n).join(" and ")} may be closed today or for the season.</p> : null}
            <ol className="dp-tl">
              {tl.rows.map((r, n) => r.p
                ? <Stop key={r.p.i} p={r.p} c={c} season={season} driveMin={r.drive ?? 0} at={r.at} onSwap={() => swap(r.i ?? 0)} />
                : <li key={`m${n}`} className="is-move"><time>{hhmm(r.at)}</time><div className="dp-body">{r.text}</div></li>)}
            </ol>
            <div className="dp-acts">
              <button type="button" className="btn btn-primary" onClick={again}>Another idea</button>
              {c.time !== "2 hours" && !sent.length ? <button type="button" className="btn btn-ghost" onClick={() => set("time", c.time === "Full day" ? "Half day" : "2 hours")}>Make it shorter</button> : null}
              <button type="button" className="btn btn-ghost" onClick={share}>{shareMsg || "Send this day"}</button>
              {(() => { const ids = lead.stops.map((x) => x.i), on = ids.length === kept.length && ids.every((x, n) => x === kept[n]); return (
                <button type="button" className="btn btn-ghost" aria-pressed={on} onClick={() => { setDay(on ? [] : ids); t("Day plan", { change: on ? "unkeep" : "keep" }); }}>{on ? "Kept on Saved ✓" : "Keep this day"}</button>
              ); })()}
            </div>
            {(sent.length ? [] : plans.slice(1)).map((p, k) => (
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
      </>}
    </div>
  );
}
