"use client";
import { shareUrl } from "@/lib/share";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { SlidePill } from "./SlidePill";
import { cents, euro, FUEL_NAME, saving, type FuelKey, type FuelWeek } from "@/lib/fuel";

const LITRES: Record<FuelKey, number[]> = { u95: [40, 50, 60], diesel: [40, 50, 60], heating: [500, 1000] };
const short = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const TAB: Record<FuelKey, string> = { u95: "Unleaded", diesel: "Diesel", heating: "Heating oil" };

export function FuelPrices({ week, dayLabel }: { week: FuelWeek; dayLabel: string }) {
  const [k, setK] = useState<FuelKey>("u95");
  const [litres, setLitres] = useState(50);
  const [msg, setMsg] = useState("");
  const f = week.fuels[k];
  const save = saving(f, litres);
  const vsAvg = saving(f, litres, "avg");
  const pos = (v: number) => `${((v - f.min) / (f.max - f.min)) * 100}%`;
  const change = f.prev ? cents(f.avg - f.prev) : null;

  const t = (name: string, data?: Record<string, string | number>) => { try { track(name, data); } catch {} };
  const pick = (x: FuelKey) => { setK(x); setLitres(x === "heating" ? 500 : 50); t("Fuel tab", { fuel: x }); };
  const share = async () => {
    const u95 = week.fuels.u95;
    const text = `Fuel in Cyprus, week of ${short(week.date)}: unleaded 95 averaged ${euro(u95.avg, 3)} a litre, but pumps ranged from ${euro(u95.min, 3)} to ${euro(u95.max, 3)}. That's up to ${euro(saving(u95, 50))} on a 50 litre tank.`;
    const url = shareUrl(`${location.origin}/petrol`, "petrol");
    try {
      t("Fuel share", { how: "share" in navigator ? "share" : "copy" });
      if (navigator.share) { await navigator.share({ title: "Fuel prices in Cyprus", text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setMsg("Copied");
    } catch { setMsg(""); }
    setTimeout(() => setMsg(""), 1800);
  };

  return (
    <section className="fp" aria-labelledby="h-fuel">
      <div className="fp-top">
        <span className="fp-tag"><i aria-hidden="true" />Weekly figures · {short(week.date)}</span>
        <button type="button" className="fp-share" onClick={share}>{msg || "Share"}</button>
      </div>
      <h2 id="h-fuel" title={`Prices for ${dayLabel}`}>Same litre, different price.</h2>
      <p className="fp-lead">The gap between the cheapest and dearest pump in Cyprus in the week of {short(week.date)}, from the government&apos;s fuel price observatory. New figures come out once a week.</p>

      <div className="fp-seg t-pills" role="tablist" aria-label="Fuel">
        <SlidePill k={k} />
        {(Object.keys(FUEL_NAME) as FuelKey[]).map((x) => (
          <button key={x} type="button" role="tab" aria-selected={k === x} className={k === x ? "on" : ""} onClick={() => pick(x)}>{TAB[x]}</button>
        ))}
      </div>

      <div className="fp-card">
        <p className="fp-big">{euro(save)}</p>
        <p className="fp-big-sub">between the cheapest and dearest {k === "heating" ? "price" : "pump"} on {litres} litres of {FUEL_NAME[k].toLowerCase()}</p>
        <div className="fp-litres" role="group" aria-label="Litres">
          {LITRES[k].map((l) => <button key={l} type="button" className={l === litres ? "on" : ""} onClick={() => { setLitres(l); t("Fuel litres", { fuel: k, litres: l }); }}>{l} L</button>)}
        </div>
        <div className="fp-bar" aria-hidden="true">
          <span className="fp-track" />
          <span className="fp-dot lo" style={{ left: "0%" }} />
          <span className="fp-dot av" style={{ left: pos(f.avg) }} />
          <span className="fp-dot hi" style={{ left: "100%" }} />
        </div>
        <div className="fp-scale">
          <span><b>{euro(f.min, 3)}</b>cheapest</span>
          <span className="mid"><b>{euro(f.avg, 3)}</b>average</span>
          <span className="end"><b>{euro(f.max, 3)}</b>dearest</span>
        </div>
        <button type="button" className="fp-near" onClick={() => { t("Stations near me"); document.getElementById("near")?.scrollIntoView({ behavior: "smooth", block: "start" }); window.dispatchEvent(new Event("wlc-locate")); }}>Stations near me</button>
        <p className="fp-note">
          {vsAvg > 0 ? <>Cheapest beats the average by {euro(vsAvg)}. </> : null}
          {change !== null && f.prevDate ? <>The average is {change < 0 ? "down" : "up"} {Math.abs(change)} cents a litre since {short(f.prevDate)}.</> : null}
        </p>
      </div>
    </section>
  );
}
