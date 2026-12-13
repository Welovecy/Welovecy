"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { useBase } from "@/lib/store";
import { locate, recentHere, saveHere } from "@/lib/here";
import { areaOf, inCyprus, nearestEat, type EatFilter, type EatNearDoc } from "@/lib/eatNear";
import type { LL } from "@/lib/types";

const FILTERS: [EatFilter, string][] = [["all", "Everything"], ["eat", "Food"], ["cafe", "Cafés"], ["out", "Drinks"]];
let docP: Promise<EatNearDoc> | null = null;
const load = () => (docP ??= fetch("/eat-near.json").then((r) => { if (!r.ok) throw new Error(); return r.json() as Promise<EatNearDoc>; }).catch((e) => { docP = null; throw e; }));

/**
 * Eat and drink near you: the nearest licensed places, from where the phone is (worked out on the phone, never sent)
 * or from the hotel set on it. It never says a place is open, because we do not know.
 */
export function EatNear({ areas }: { areas: { id: string; name: string; href: string }[] }) {
  const base = useBase();
  const [ready, setReady] = useState(false);
  const [here, setHere] = useState<LL | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [doc, setDoc] = useState<EatNearDoc | null>(null);
  const [f, setF] = useState<EatFilter>("all");
  const [more, setMore] = useState(false);
  useEffect(() => { const h = recentHere(); if (h && inCyprus(h)) setHere(h); setReady(true); }, []);
  const from = here ? { ll: here, n: "you" } : base ? { ll: base.ll, n: base.n } : null;
  useEffect(() => { if (from && !doc) load().then(setDoc).catch(() => setMsg("The list did not load. Check your connection and try again.")); }, [from, doc]);
  const rows = useMemo(() => (from && doc ? nearestEat(from.ll, doc.eat, f, 30, doc.offers) : []), [from?.ll[0], from?.ll[1], doc, f]); // eslint-disable-line react-hooks/exhaustive-deps
  const area = areas.find((a) => a.id === areaOf(rows));

  const find = async () => {
    setBusy(true); setMsg("");
    const ll = await locate();
    setBusy(false);
    if (!ll) { setMsg("We could not get your location. Allow it for this site in your phone's settings, or pick an area above."); try { track("Eat near", { how: "refused" }); } catch {} return; }
    if (!inCyprus(ll)) { setMsg("You look to be outside Cyprus right now. Pick an area above, or set your hotel in Search."); try { track("Eat near", { how: "abroad" }); } catch {} return; }
    saveHere(ll); setHere(ll); setMore(false);
    try { track("Eat near", { how: "located" }); } catch {}
  };

  if (!ready) return <div className="en-hold" aria-hidden="true" />;
  return (
    <div className="en">
      <div className="eat-head">
        <h2>{from ? `Near ${from.n}` : "Near you"}</h2>
        <p>{from ? "Nearest first. Walking and driving times are estimates from distance. We can't see who is open, so check before you go." : "See the places to eat and drink closest to where you are standing."}</p>
      </div>
      {!here ? (
        <div className={from ? "en-ask is-quiet" : "en-ask"}>
          <button type="button" className={from ? "btn btn-ghost press" : "btn btn-primary press"} onClick={find} disabled={busy}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z" /></svg>
            {busy ? "Finding you…" : from ? "Use where I am now" : "Use my location"}
          </button>
          {!from ? <small>Worked out on your phone. Never sent to us or stored.</small> : null}
        </div>
      ) : null}
      {msg ? <p className="en-msg" role="status">{msg}</p> : null}
      {from ? (
        <>
          <div className="en-f" role="group" aria-label="Show">
            {[...(doc?.offers ? [["offers", "Offers"] as [EatFilter, string]] : []), ...FILTERS].map(([id, t]) => <button key={id} type="button" aria-pressed={f === id} onClick={() => { setF(id); setMore(false); }}>{t}</button>)}
          </div>
          {doc ? (
            rows.length ? (
              <ul className="ios-group rise">
                {rows.slice(0, more ? 30 : 10).map((r, i) => (
                  <li key={r.id} style={{ ["--i" as string]: Math.min(i, 10) }}>
                    <Link prefetch={false} className="ios-row press" href={`/listing/${encodeURIComponent(r.id)}`}>
                      <span className="ios-row-t"><strong>{r.n}</strong><span>{r.offer ? <em className="offer-em">{r.offer}</em> : <>{r.what}{r.winter ? " · On the municipality's winter list" : ""}</>}</span></span>
                      <span className="eat-n">{r.far}</span><i className="ios-chev" aria-hidden="true">›</i>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="en-msg">Nothing of that kind with an exact pin yet.</p>
          ) : !msg ? <div className="en-hold" aria-hidden="true" /> : null}
          {doc && rows.length > 10 && !more ? <button type="button" className="btn btn-ghost press en-more" onClick={() => setMore(true)}>Show {rows.length - 10} more</button> : null}
          {area ? <Link className="btn btn-primary eat-all" href={area.href}>Everything in {area.name}</Link> : null}
        </>
      ) : null}
    </div>
  );
}
