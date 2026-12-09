import { LangSwitch } from "@/components/LangSwitch";
import Link from "next/link";
import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { BusesNearMe } from "@/components/BusesNearMe";
import { BUS } from "@/lib/data";
import { AppHead } from "@/components/Bits";
import { RouteRow } from "@/components/Buses";
import { BusFinder, type LiteRoute } from "@/components/BusFinder";

export const metadata: Metadata = {
  openGraph: ogMeta("/buses"), title: "Buses in Cyprus: routes, stops, next buses", description: "Every scheduled bus route in the Republic of Cyprus, plus buses and shuttles to Larnaca and Paphos airports." };

const AREAS = ["Ayia Napa, Protaras and Paralimni", "Paphos", "Limassol", "Larnaca", "Nicosia", "Intercity"];
const byNum = (a: { r: string }, b: { r: string }) => a.r.localeCompare(b.r, "en", { numeric: true });

export default function Buses() {
  const routes = Object.values(BUS.routes);
  const shuttles = BUS.airport.filter((a) => a.type !== "Public bus");
  const lite: LiteRoute[] = routes.filter((r) => AREAS.includes(r.a)).sort(byNum).map((r) => ({
    k: r.a + r.r, r: r.r, a: r.a, op: r.op, l: r.l, to: r.to.slice(0, 3).join(" or "), air: r.air, web: r.web || BUS.ops[r.op]?.web || null,
    q: [r.r, r.l, r.gl, ...r.to, ...r.from, r.a].join(" ").toLowerCase(),
  }));
  return (
    <div className="app-page">
      <AppHead title="Buses" crumbs={[["Home", "/"], ["Buses"]]} action={<LangSwitch to="/el/buses" label="Ελληνικά" set="el" />} />
      <div className="wrap bus-wrap">
        <BusesNearMe />

        <section id="airport" aria-labelledby="h-air" className="bus-air">
          <h2 id="h-air" className="sheet-h">To and from the airports</h2>
          <p className="muted small">Meeting a flight or catching one? <Link href="/flights">See live arrivals and departures</Link>.</p>
          {(["LCA", "PFO"] as const).map((code) => {
            const list = routes.filter((r) => r.air === code).sort(byNum);
            return (
              <details key={code} className="bus-card">
                <summary>
                  <span><b>{code === "LCA" ? "Larnaca Airport" : "Paphos Airport"}</b><small>Public buses {list.map((r) => r.r).join(", ")}</small></span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </summary>
                <div>{list.map((r) => <RouteRow key={r.a + r.r} r={r} />)}</div>
              </details>
            );
          })}
          <details className="bus-card">
            <summary>
              <span><b>Airport shuttles</b><small>{shuttles.length} private services with their own tickets</small></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <ul className="rows rows-flat">
              {shuttles.map((s) => (
                <li key={s.op + s.route}>
                  <div className="row" style={{ cursor: "default" }}>
                    <span className="busnum" aria-hidden="true">{s.air.split(";")[0]}</span>
                    <span className="rowtxt">
                      <strong>{s.route}</strong>
                      <span>{s.op}{s.change.startsWith("Yes") ? " · change needed" : ""} · {s.board}</span>
                      <span>{s.ph}{s.web ? <> · <a href={s.web} target="_blank" rel="noopener noreferrer">Times and booking</a></> : null}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <p className="hint">Check the operator&apos;s site for your travel date.</p>
          </details>
        </section>

        <details className="dfold" id="routes">
          <summary><span><b>Every route</b><small>{lite.length} routes: find one by number or place</small></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
          <div className="dfold-in"><BusFinder routes={lite} areas={AREAS} /></div>
        </details>
        <p className="hint">Routes from <a href={BUS.source.u} target="_blank" rel="noopener noreferrer">{BUS.source.t}</a>. Times change by season, so check the timetable before you travel.</p>
      </div>
    </div>
  );
}
