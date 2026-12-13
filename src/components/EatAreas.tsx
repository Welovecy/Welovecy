"use client";
import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { SlidePill } from "./SlidePill";
import { EatNear } from "./EatNear";

export interface EatArea { id: string; name: string; total: number; href: string; winter: number; cuisines: { t: string; href: string; n: number }[]; out: { t: string; href: string; n: number }[] }

/**
 * Eat and drink: "Near me" first, then one area at a time. Tap a tab and the page changes in place; every panel is
 * in the page from the start and CSS shows the chosen one.
 */
export function EatAreas({ areas, winterNow }: { areas: EatArea[]; winterNow: boolean }) {
  const [sel, setSel] = useState("near");
  const pick = (id: string) => { setSel(id); try { track("Eat area", { area: id }); } catch {} };
  const css = `#eat-areas[data-area="near"] #eat-near{display:grid}` + areas.map((a) => `#eat-areas[data-area="${a.id}"] #eat-${a.id}{display:grid}`).join("");
  return (
    <div id="eat-areas" data-area={sel}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="eat-tabs t-pills" role="tablist" aria-label="Where">
        <SlidePill k={sel} />
        <button type="button" role="tab" aria-selected={sel === "near"} aria-controls="eat-near" onClick={() => pick("near")}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z" /></svg> Near me
        </button>
        {areas.map((a) => <button key={a.id} type="button" role="tab" aria-selected={sel === a.id} aria-controls={`eat-${a.id}`} onClick={() => pick(a.id)}>{a.name}</button>)}
      </div>
      <section id="eat-near" className="eat-panel" role="tabpanel" aria-label="Near me">
        <EatNear areas={areas.map((a) => ({ id: a.id, name: a.name, href: a.href }))} />
      </section>
      {areas.map((a) => (
        <section key={a.id} id={`eat-${a.id}`} className="eat-panel" role="tabpanel" aria-label={a.name}>
          <div className="eat-head">
            <h2>{a.name}</h2>
            <p><b>{a.total}</b> licensed places to eat and drink{winterNow && a.winter >= 3 ? <>, <b>{a.winter}</b> confirmed open this winter</> : null}.</p>
          </div>
          {a.cuisines.length ? (
            <div className="ios-sec">
              <h3 className="ios-h">By cuisine</h3>
              <ul className="ios-group rise">
                {a.cuisines.map((c, i) => <li key={c.href} style={{ ["--i" as string]: i }}><Link prefetch={false} className="ios-row press" href={c.href}><span className="ios-row-t"><strong>{c.t}</strong></span><span className="eat-n">{c.n}</span><i className="ios-chev" aria-hidden="true">›</i></Link></li>)}
              </ul>
            </div>
          ) : null}
          {a.out.length ? (
            <div className="ios-sec">
              <h3 className="ios-h">By kind of place</h3>
              <ul className="ios-group">
                {a.out.map((c) => <li key={c.href}><Link prefetch={false} className="ios-row press" href={c.href}><span className="ios-row-t"><strong>{c.t}</strong></span><span className="eat-n">{c.n}</span><i className="ios-chev" aria-hidden="true">›</i></Link></li>)}
              </ul>
            </div>
          ) : null}
          <Link className="btn btn-primary eat-all" href={a.href}>Everything in {a.name}</Link>
        </section>
      ))}
    </div>
  );
}
