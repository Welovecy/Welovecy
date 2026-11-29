"use client";
import { useEffect, useState } from "react";
import { cyClock, nextDepartures, whenText, type Departure, type StopTimes } from "@/lib/busTimes";

/**
 * Next scheduled buses from one stop or a pair of stops. Rows have a fixed height and the list keeps
 * room for `limit` rows from the first paint, so nothing below it moves when the times arrive.
 */
export function NextBuses({ ids, limit = 4, title, note = true }: { ids: string[]; limit?: number; title?: string; note?: boolean }) {
  const [data, setData] = useState<Record<string, StopTimes> | null>(null);
  const [failed, setFailed] = useState(false);
  const [clock, setClock] = useState<{ date: string; mins: number } | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    let live = true;
    Promise.all(ids.map((id) => fetch(`/data/bus/${id}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)))
      .then((list) => {
        if (!live) return;
        const got = Object.fromEntries(list.map((x, i) => [ids[i], x]).filter((e) => e[1]));
        if (Object.keys(got).length) setData(got); else setFailed(true);
      });
    setClock(cyClock());
    const t = setInterval(() => setClock(cyClock()), 30_000);
    return () => { live = false; clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const deps: Departure[] = data && clock ? nextDepartures(data, clock.date, clock.mins, limit, 18 * 60) : [];
  const ready = !!(data && clock);
  const rows = Array.from({ length: limit });

  return (
    <div className="nb">
      {title ? <p className="nb-title">{title}</p> : null}
      <ol className="nb-list" style={{ minHeight: limit * 44 }} aria-live="polite" aria-busy={!ready && !failed}>
        {ready && deps.length
          ? deps.map((d) => (
              <li key={d.route + d.to + d.at} className="nb-row">
                <span className="busnum nb-num">{d.route}</span>
                <span className="nb-to">{d.to}</span>
                <span className={`nb-when${d.at - clock!.mins < 60 ? " soon" : ""}`}>{whenText(d.at, clock!.mins)}</span>
              </li>
            ))
          : ready || failed
            ? <li className="nb-empty">{failed ? "No departures listed for this stop." : "No buses due from here for a while. Check the timetable for tomorrow."}</li>
            : rows.map((_, i) => <li key={i} className="nb-row nb-ghost" aria-hidden="true"><span className="busnum nb-num" /><span className="nb-to" /><span className="nb-when" /></li>)}
      </ol>
      {note ? <p className="nb-note">Timetable times from the official schedule. Buses can run a few minutes late.</p> : null}
    </div>
  );
}
