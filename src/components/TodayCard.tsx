"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useWeather } from "./Weather";
import { useBase } from "@/lib/store";
import { DEST_CENTRE } from "@/lib/centres";
import { cyTime, sunTimes, symbolInfo } from "@/lib/weather";
import type { DestId } from "@/lib/types";

const NAME: Record<DestId, string> = { ayianapa: "Ayia Napa", protaras: "Protaras", paphos: "Paphos", akamas: "Akamas", limassol: "Limassol", larnaca: "Larnaca", nicosia: "Nicosia", troodos: "Troodos" };

/**
 * "Today, from where you're staying": the day at a glance for the visitor's area (their saved base,
 * otherwise Ayia Napa). Every tile keeps its size while it loads, so nothing moves.
 */
export function TodayCard({ date, pharmacies, districtOf, weekend, fuel }: {
  date: string; pharmacies: Record<string, number>; districtOf: Record<string, string>; weekend: number; fuel: string;
}) {
  const base = useBase();
  const d = ((base?.area as DestId) && DEST_CENTRE[base!.area as DestId] ? base!.area : "ayianapa") as DestId;
  const w = useWeather(d);
  const [sunset, setSunset] = useState<string | null>(null);
  useEffect(() => { setSunset(cyTime(sunTimes(new Date(), DEST_CENTRE[d]).set)); }, [d]);
  const dist = districtOf[d] ?? "famagusta";
  const ph = pharmacies[dist] ?? 0;
  const today = w?.days?.find((x) => x.date === date);
  const sky = today ? symbolInfo(today.sym).label : w ? symbolInfo(w.sym).label : "";
  return (
    <section className="today" aria-labelledby="h-today">
      <div className="today-head">
        <h2 id="h-today">Today</h2>
        <span>{new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} · {base ? `near ${base.n}` : NAME[d]}</span>
      </div>
      <ul className="now-tiles today-tiles">
        <li><Link href="/weather"><small>Weather</small><strong>{today ? `${Math.round(today.hi)}°` : w ? `${w.t}°` : w === null ? "See" : "\u00a0"}</strong><span>{sky ? `${sky.toLowerCase()} · sunset ${sunset ?? ""}` : w === null ? `forecast · sunset ${sunset ?? ""}` : `sunset ${sunset ?? "\u00a0"}`}</span></Link></li>
        <li><Link href={`/pharmacies-on-duty/${dist}`}><small>Tonight</small><strong>{ph || "\u00a0"}</strong><span>{ph === 1 ? "duty pharmacy" : "duty pharmacies"}</span></Link></li>
        <li><Link href="/this-weekend"><small>This weekend</small><strong>{weekend}</strong><span>things on</span></Link></li>
        <li><Link href="/petrol"><small>Unleaded</small><strong>{fuel}</strong><span>week average</span></Link></li>
      </ul>
    </section>
  );
}
