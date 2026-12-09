import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { DESTINATIONS } from "@/lib/data";
import { PageHead } from "@/components/Bits";
import { WeatherNow } from "@/components/Weather";
import { MonthPicker } from "@/components/MonthPicker";
import { CLIMATE_SOURCE } from "@/lib/weather";

export const metadata: Metadata = {
  openGraph: ogMeta("/weather"),
  title: "Weather in Cyprus, now and by month",
  description: "Live weather for every area of Cyprus, plus what to expect each month: day and night temperatures, sea temperature, rain and sunshine.",
};

export default function WeatherPage() {
  const areas = DESTINATIONS.map((d) => ({ id: d.id, name: d.name }));
  return (
    <>
      <PageHead title="Weather" lead="Right now by area, then what to expect in the month you come." crumbs={[["Home", "/"], ["Weather"]]} />
      <section className="wrap pad-top" aria-labelledby="h-now">
        <div className="sec-head"><h2 id="h-now">Right now</h2></div>
        <div className="wx-grid">
          {areas.map((a) => (
            <a key={a.id} className="wx-card" href={`/destinations/${a.id}#s-weather`}>
              <strong>{a.name}</strong>
              <WeatherNow d={a.id} name={a.name} compact />
            </a>
          ))}
        </div>
      </section>
      <section className="wrap" aria-labelledby="h-when">
        <div className="sec-head"><h2 id="h-when">When are you coming?</h2></div>
        <MonthPicker areas={areas} />
        <p className="muted small" style={{ marginTop: 16 }}>Air temperature, rain and sunshine are long-term averages from the Cyprus Department of Meteorology; sea temperatures are approximate (weather2travel). Source: <a href={CLIMATE_SOURCE.u} target="_blank" rel="noopener noreferrer">Climate of Cyprus</a>, checked {CLIMATE_SOURCE.checked}.</p>
      </section>
    </>
  );
}
