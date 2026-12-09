"use client";
import { useEffect, useState } from "react";
import { symbolInfo, type Now } from "@/lib/weather";

/** The towns on the morning page, in the order people look for them. Kept here so the page's data files stay out of the browser bundle. */
const MORNING_TOWNS = [["limassol", "Limassol"], ["nicosia", "Nicosia"], ["larnaca", "Larnaca"], ["paphos", "Paphos"], ["ayianapa", "Ayia Napa"], ["troodos", "Troodos"]] as const;

/** Right now in six places, from the same forecast the weather page uses. The tiles keep their size while the numbers arrive, so nothing moves. */
export function MorningWeather() {
  const [wx, setWx] = useState<Record<string, Now | null>>({});
  useEffect(() => {
    let live = true;
    for (const [id] of MORNING_TOWNS) {
      fetch(`/api/weather/${id}`).then((r) => (r.ok ? r.json() : null)).then((j: Now | null) => { if (live) setWx((w) => ({ ...w, [id]: j && typeof j.t === "number" ? j : null })); }).catch(() => { if (live) setWx((w) => ({ ...w, [id]: null })); });
    }
    return () => { live = false; };
  }, []);
  return (
    <ul className="mo-wx" aria-label="The weather right now">
      {MORNING_TOWNS.map(([id, name]) => {
        const n = wx[id];
        // "up to" only makes sense while the day is ahead of us: from mid-afternoon the line gives tomorrow instead
        const late = Number(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Nicosia" }).slice(0, 2)) >= 15;
        const iso = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Nicosia" });
        const want = iso(new Date(Date.now() + (late ? 864e5 : 0)));
        const day = n?.days?.find((x) => x.date === want);
        return (
          <li key={id} className="mo-wx-t">
            <span className="mo-wx-n">{name}</span>
            <strong className="mo-wx-v">{n ? `${Math.round(n.t)}°` : id in wx ? "–" : " "}</strong>
            <span className="mo-wx-l">{n ? `${symbolInfo(n.sym).label}${day ? ` · ${late ? "tomorrow" : "up to"} ${Math.round(day.hi)}°` : ""}` : id in wx ? "Not available just now" : " "}</span>
          </li>
        );
      })}
    </ul>
  );
}
