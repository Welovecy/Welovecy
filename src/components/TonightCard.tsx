"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { openAphrodite } from "./Ask";
import { RESORTS, type PlanPlace, type Season } from "@/lib/planner";
import { eatNear, eventsTonight, sunsetSpot, type EatPick, type TonightDoc } from "@/lib/tonight";
import type { LL } from "@/lib/types";
import { cyTime, sunTimes } from "@/lib/weather";

let docP: Promise<TonightDoc> | null = null;
const load = () => (docP ??= fetch("/tonight.json").then((r) => (r.ok ? (r.json() as Promise<TonightDoc>) : Promise.reject(new Error(String(r.status))))).catch((e) => { docP = null; throw e; }));

function Eat({ x }: { x: EatPick }) {
  return (
    <li>
      <Link prefetch={false} className="dp-name" href={`/listing/${encodeURIComponent(x.id)}`}>{x.n}</Link>
      <p className="dp-sub">{x.kind} · {x.walk ? `about ${x.walk} min on foot` : `about ${x.drive} min by car · €${x.taxi![0]}–${x.taxi![1]} by taxi`} (estimate)</p>
    </li>
  );
}

/**
 * The evening card: what we know for certain first (sunset, what is on nearby), then a short list of places to eat
 * that the visitor checks are open, then the way home. One note, not one per place. Worked out on the phone.
 */
export function TonightCard({ from, pool, season, onShare, shareMsg }: { from: { n: string; ll: LL; d?: string }; pool: PlanPlace[]; season: Season; onShare: () => void; shareMsg: string }) {
  const [doc, setDoc] = useState<TonightDoc | null | "off">(null);
  const [now, setNow] = useState<Date | null>(null);
  const [all, setAll] = useState(false);
  useEffect(() => { setNow(new Date()); load().then(setDoc).catch(() => setDoc("off")); }, []);

  const eat = useMemo(() => (doc && doc !== "off" ? eatNear(doc.eat, from.ll) : null), [doc, from]);
  const spot = useMemo(() => sunsetSpot(pool, from.ll), [pool, from]);
  const on = useMemo(() => (doc && doc !== "off" ? eventsTonight(doc.events, from.ll) : []), [doc, from]);
  if (!now || doc === null) return <div className="bnm-ghost" aria-busy="true"><span /><span /><span /></div>;

  const set = sunTimes(now, from.ll).set, toGo = Math.round((set.getTime() - now.getTime()) / 60000);
  const quiet = !!from.d && RESORTS.has(from.d) && !season.resortsOpen;
  const food = eat ? (all ? eat.eat : eat.eat.slice(0, 3)) : [], drink = eat ? (all ? eat.drink : eat.drink.slice(0, 1)) : [];
  const more = eat ? eat.eat.length + eat.drink.length - food.length - drink.length : 0;
  return (
    <section className="dp-card" aria-live="polite" aria-label="Your evening">
      <p className="dp-eye">Tonight, from {from.n}</p>
      <h2 className="dp-title">{toGo > 15 ? `Sunset at ${cyTime(set)}, then dinner nearby` : "Dinner nearby"}</h2>
      <ol className="dp-tl tn-tl">
        <li className="is-move">
          <time>{cyTime(set)}</time>
          <div className="dp-body">
            {toGo > 15 ? <>The sun sets in {toGo >= 60 ? `${Math.floor(toGo / 60)} h ${toGo % 60} min` : `${toGo} min`}.</> : toGo > 0 ? <>The sun is setting now.</> : <>The sun has set.</>}
            {spot && toGo > 15 ? <> Catch the last light at <Link prefetch={false} href={spot.p.h}>{spot.p.n}</Link>, about {spot.walk ? `${spot.walk} min on foot` : `${spot.drive} min by car`} (estimate).</> : null}
          </div>
        </li>
        {on.map(({ e, walk, drive }) => (
          <li key={e.id} className="is-move">
            <time>On</time>
            <div className="dp-body"><Link prefetch={false} href={`/events#${e.id}`}><b>{e.name}</b></Link>{e.name.includes(e.town) ? "" : `, ${e.town}`}{walk ? `, about ${walk} min on foot (estimate)` : drive ? `, about ${drive} min by car (estimate)` : ""}. {e.time ?? "Check its days and hours"}</div>
          </li>
        ))}
      </ol>
      {doc === "off" || !eat ? <p className="dp-empty">Places to eat aren&apos;t loading right now. Check your connection and try again.</p>
        : !eat.eat.length ? <p className="dp-sub">We have no restaurant pinned within a short drive of {from.n}. <Link href="/eat-drink">See places to eat by area</Link>.</p>
        : (
          <>
            <div className="tn-head">
              <h3 className="tn-h">{eat.walkable ? "To eat, within a walk" : "To eat, a short drive away"}</h3>
              <p className="dp-sub">{quiet ? "Most places here are closed until April, so call before you set off." : "Nearest first. Check a place is open before you go."}</p>
            </div>
            <ul className="tn-list">{food.map((x) => <Eat key={x.id} x={x} />)}</ul>
            {drink.length ? <><h3 className="tn-h">For a drink after</h3><ul className="tn-list">{drink.map((x) => <Eat key={x.id} x={x} />)}</ul></> : null}
            {more > 0 ? <button type="button" className="dp-swap" onClick={() => setAll(true)}>Show {more} more</button> : null}
            <p className="dp-sub">{eat.walkable ? `Getting home: all within about 15 minutes on foot of ${from.n}.` : "Getting home: the taxi ranges are for the ride back too. With your hotel set, a place\u2019s page shows the last bus back."}</p>
          </>
        )}
      <div className="dp-acts">
        <button type="button" className="btn btn-primary" onClick={onShare}>{shareMsg || "Send this evening"}</button>
      </div>
      <button type="button" className="ans-ask" onClick={() => openAphrodite(`What's good to do this evening near ${from.n}?`)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/aphrodite-96.webp" alt="" width={22} height={22} />
        Ask Aphrodite about tonight
      </button>
      <p className="dp-note">From the official register of licensed places. We don&apos;t hold their opening hours, so we never say a place is open. Need a chemist? <Link href="/pharmacies-on-duty">Pharmacies on duty tonight</Link>.</p>
    </section>
  );
}
