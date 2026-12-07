"use client";
import { headText } from "@/lib/towns";
import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { tr, type Lang } from "@/lib/el";
import { covers, cyClock, lateText, liveMap, nextDepartures, whenText, type Departure, type LiveRow, type StopTimes } from "@/lib/busTimes";

/** One live request per 25 seconds for the whole page, however many stop cards are showing. */
/** One "Next buses" analytics event per page view, however many stop cards are showing. */
let seenOn = "";
let shared: { at: number; p: Promise<Map<string, number> | undefined> } | null = null;
export function liveDelays() {
  if (!shared || Date.now() - shared.at > 25_000) {
    shared = { at: Date.now(), p: fetch("/api/bus-live").then((r) => (r.ok ? r.json() : null)).then((j: { t: number; u: LiveRow[] } | null) => (j?.t ? liveMap(j.u) : undefined)).catch(() => undefined) };
  }
  return shared.p;
}

/**
 * Next scheduled buses from one stop or a pair of stops. Rows have a fixed height and the list keeps
 * room for `limit` rows from the first paint, so nothing below it moves when the times arrive.
 */
export function NextBuses({ ids, limit = 4, title, note = true, lang, names }: { ids: string[]; limit?: number; title?: string; note?: boolean; lang?: Lang; /** final stops' names in the page's language */ names?: Record<string, string> }) {
  const [data, setData] = useState<Record<string, StopTimes> | null>(null);
  const [failed, setFailed] = useState(false);
  const [clock, setClock] = useState<{ date: string; mins: number } | null>(null);
  const [live, setLive] = useState<Map<string, number> | undefined>(undefined);
  const key = ids.join(",");

  useEffect(() => {
    let live = true;
    Promise.all(ids.map((id) => fetch(`/data/bus/${id}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)))
      .then((list) => {
        if (!live) return;
        const got = Object.fromEntries(list.map((x, i) => [ids[i], x]).filter((e) => e[1]?.r?.length));
        if (Object.keys(got).length) setData(got); else setFailed(true);
      });
    // live delays, refreshed every 30 seconds while the page is on screen
    const pull = () => {
      if (document.visibilityState !== "visible") return;
      liveDelays().then((m) => { if (live) setLive(m); });
    };
    pull();
    setClock(cyClock());
    const t = setInterval(() => { setClock(cyClock()); pull(); }, 30_000);
    return () => { live = false; clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || !data || !clock || seenOn === location.pathname) return;
    sent.current = true; seenOn = location.pathname;
    try { track("Next buses", { page: location.pathname.split("/")[1] || "home", live: live?.size ? "yes" : "no" }); } catch {}
  }, [data, clock, live]);
  const deps: Departure[] = data && clock ? nextDepartures(data, clock.date, clock.mins, limit, 18 * 60, live) : [];
  const ready = !!(data && clock);
  // after the published timetable ends, say so rather than "no buses"
  const outOfDate = ready && !Object.values(data!).some((st) => covers(st, clock!.date));
  const rows = Array.from({ length: limit });

  return (
    <div className="nb">
      {title ? <p className="nb-title">{title}</p> : null}
      <ol className="nb-list" style={{ minHeight: limit * 44 }} aria-live="polite" aria-busy={!ready && !failed}>
        {ready && deps.length
          ? deps.map((d) => (
              <li key={d.route + d.to + d.at} className="nb-row t-reveal">
                <span className="busnum nb-num">{d.route}</span>
                <span className="nb-to">{(lang === "el" && tr(lang, headText(d.to, d.op)) !== headText(d.to, d.op) ? tr(lang, headText(d.to, d.op)) : names?.[d.to]) ?? headText(d.to, d.op)}</span>
                <span className="nb-right">
                  <span className={`nb-when${d.at + (d.late ?? 0) - clock!.mins < 60 ? " soon" : ""}`}><span key={whenText(d.at + (d.late ?? 0), clock!.mins, lang)} className="t-subtle">{whenText(d.at + (d.late ?? 0), clock!.mins, lang)}</span></span>
                  {d.late !== undefined
                    ? <span className={`nb-live${d.late >= 3 ? " late" : ""}`}><i aria-hidden="true" />{tr(lang, "Live")} · {lang === "el" && Math.abs(d.late) >= 1 ? `${d.late > 0 ? "+" : "−"}${Math.abs(d.late)}′` : lateText(d.late, lang)}</span>
                    : lang === "el" ? null : <span className="nb-live nb-sched">Timetable</span>}
                </span>
              </li>
            ))
          : ready || failed
            ? <li className="nb-empty">{tr(lang, failed ? "No departures listed for this stop." : outOfDate ? "We're updating the timetable. Check the operator's timetable for now." : "No buses due from here for a while. Check the timetable for tomorrow.")}</li>
            : rows.map((_, i) => <li key={i} className="nb-row nb-ghost" aria-hidden="true"><span className="busnum nb-num" /><span className="nb-to" /><span className="nb-when" /></li>)}
      </ol>
      {note ? <p className="nb-note">{tr(lang, "“Timetable” is the official scheduled time at this stop. “Live” means the bus is reporting where it is, so the time includes its delay.")}</p> : null}
    </div>
  );
}
