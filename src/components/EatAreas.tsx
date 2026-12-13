"use client";
import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { SlidePill } from "./SlidePill";

export interface EatArea { id: string; name: string; total: number; href: string; winter: number; cuisines: { t: string; href: string; n: number }[]; out: { t: string; href: string; n: number }[] }

/**
 * Eat and drink, one area at a time: tap an area and the page changes in place. Every area's panel is in the page
 * from the start and CSS shows the chosen one, so a phone that has a hotel set opens on that hotel's area before
 * the first paint (the small script below) and nothing moves after load.
 */
export function EatAreas({ areas, winterNow }: { areas: EatArea[]; winterNow: boolean }) {
  // on the phone the small script below has already chosen the hotel's area before React wakes, so start from what the page shows
  const [sel, setSel] = useState(() => { const a = typeof document === "undefined" ? undefined : document.getElementById("eat-areas")?.dataset.area; return a && areas.some((x) => x.id === a) ? a : areas[0].id; });
  const pick = (id: string) => { setSel(id); try { track("Eat area", { area: id }); } catch {} };
  const css = areas.map((a) => `#eat-areas[data-area="${a.id}"] #eat-${a.id}{display:grid}`).join("");
  const boot = `(function(){try{var b=JSON.parse(localStorage.getItem("wlc-base-v2")||"null"),c=document.getElementById("eat-areas");if(b&&b.area&&c&&c.querySelector('[role=tab][data-id="'+b.area+'"]')){c.dataset.area=b.area;c.querySelectorAll("[role=tab]").forEach(function(t){t.setAttribute("aria-selected",String(t.dataset.id===b.area))})}}catch(e){}})()`;
  return (
    <div id="eat-areas" data-area={sel} suppressHydrationWarning>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="eat-tabs t-pills" role="tablist" aria-label="Area">
        <SlidePill k={sel} />
        {areas.map((a) => <button key={a.id} type="button" role="tab" data-id={a.id} aria-selected={sel === a.id} aria-controls={`eat-${a.id}`} suppressHydrationWarning onClick={() => pick(a.id)}>{a.name}</button>)}
      </div>
      <script dangerouslySetInnerHTML={{ __html: boot }} />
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
