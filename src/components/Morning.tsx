import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { MorningWeather } from "@/components/MorningWeather";
import { dayLong, morningFacts } from "@/lib/morning";
import { liveUpdates } from "@/lib/updates";
import { euro } from "@/lib/fuel";

/** "Cyprus this morning": one screen of what a resident checks before leaving the house. Nothing here is written by hand; every line is read from data the site already holds. */
export function Morning({ today }: { today: string }) {
  const f = morningFacts(today);
  const u95 = f.fuel.fuels.u95;
  const move = u95.prev ? Math.round((u95.avg - u95.prev) * 100) : 0;
  const news = liveUpdates().slice(0, 3);
  // the page is rebuilt every ten minutes, so the headline can follow the clock
  const hour = Number(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Nicosia" }).slice(0, 2));
  const Row = ({ href, t, s }: { href: string; t: string; s: string }) => (
    <li><Link className="ios-row" href={href}><span className="ios-row-t"><strong>{t}</strong><span>{s}</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
  );
  return (
    <>
      <AppHead title={hour < 12 ? "Cyprus this morning" : hour < 18 ? "Cyprus today" : "Cyprus this evening"} sub={dayLong(today)} crumbs={[["Home", "/"], ["This morning"]]} />
      <section className="wrap mo" aria-label="Today at a glance">
        <MorningWeather />
        <ul className="mo-sun">
          <li><span>Sunrise</span><strong>{f.rise}</strong></li>
          <li><span>Sunset</span><strong>{f.set}</strong></li>
          {f.sea !== null ? <li><span>Sea, usually</span><strong>{f.sea}°C</strong></li> : null}
        </ul>
        <ul className="ios-group">
          <Row href="/pharmacies-on-duty" t="Pharmacies on duty today" s={`${f.duty.n} across the island · ${f.duty.hours}`} />
          <Row href="/petrol" t={`Unleaded ${euro(u95.avg, 3)} a litre`} s={`${move ? `${move < 0 ? "Down" : "Up"} ${Math.abs(move)} ${Math.abs(move) === 1 ? "cent" : "cents"} · ` : ""}island-wide average, diesel ${euro(f.fuel.fuels.diesel.avg, 3)}`} />
          <Row href="/this-weekend" t={f.on.length ? `On today: ${f.on[0].name}` : "What's on"} s={f.on.length > 1 ? `and ${f.on.length - 1} more across the island` : f.on.length ? f.on[0].town : "Events and this weekend"} />
          <Row href="/buses" t="Next bus near me" s="Stops nearest you, with live delays where the feed has them" />
          <Row href="/flights" t="Flights" s="Larnaca and Paphos, arrivals and departures" />
        </ul>
        {news.length ? (
          <>
            <h2 className="dsec-h">Island Updates</h2>
            <ul className="ios-group">
              {news.map((u) => <Row key={u.slug} href={`/updates/${u.slug}`} t={u.title} s={u.summary.length > 64 ? u.summary.slice(0, 62).replace(/\s+\S*$/, "") + "…" : u.summary} />)}
            </ul>
          </>
        ) : null}
        <p className="tag mo-src">Weather from MET Norway. Sunrise and sunset are worked out for the middle of the island and are good to a few minutes anywhere on it. The sea figure is the month&apos;s average. Pharmacies from the official rota, fuel from the Consumer Protection Service&apos;s weekly figures.</p>
      </section>
    </>
  );
}
