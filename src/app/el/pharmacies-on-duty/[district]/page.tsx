import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DISTRICTS, DUTY_SOURCE, addDays, cyToday, dirFor, dutyHours, dutyHref, dutyOn, getDistrict } from "@/lib/duty";
import { LangSwitch } from "@/components/LangSwitch";
import { tr } from "@/lib/el";

type P = { params: Promise<{ district: string }> };
export const dynamicParams = false;
export const revalidate = 600;
export function generateStaticParams() { return DISTRICTS.map((d) => ({ district: d.id })); }

const T = (en: string) => tr("el", en);
const day = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("el-GR", { ...opts, timeZone: "UTC" });
const elHref = (id: string) => `/el/pharmacies-on-duty/${id}`;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = getDistrict((await params).district);
  if (!d) return {};
  return {
    title: { absolute: `${T("Pharmacies on duty today")}, ${day(cyToday(), { day: "numeric", month: "short" })}: ${T(d.name)}` },
    alternates: { canonical: elHref(d.id), languages: { en: dutyHref(d.id), el: elHref(d.id) } },
  };
}

/** Tonight's duty pharmacies in Greek. The rota's towns and addresses are already Greek, so only the frame is ours. */
export default async function DutyDistrictEl({ params }: P) {
  const d = getDistrict((await params).district);
  if (!d) notFound();
  const today = cyToday();
  const list = dutyOn(d.id, today) ?? [];
  const h = dutyHours(today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i + 1)).map((iso) => ({ iso, list: dutyOn(d.id, iso) }));
  return (
    <div lang="el">
      <section className="wrap pad-top" aria-labelledby="h-tonight">
        <p className="eyebrow">{day(today)}</p>
        <h1 id="h-tonight" style={{ fontSize: "clamp(28px,7vw,44px)", marginTop: 4 }}>{T("Pharmacies on duty today")}</h1>
        <p className="stop-dir big">{T(d.name)}</p>
        <div className="chips" role="navigation" style={{ marginTop: 12 }}>
          {DISTRICTS.map((x) => <Link key={x.id} className="chip stay-chip" href={elHref(x.id)} aria-current={x.id === d.id ? "page" : undefined}>{T(x.name)}</Link>)}
        </div>
        <div className="duty-hours" style={{ marginTop: 14 }}><strong>{h.text.replace(/ to /g, ` ${T("to")} `).replace(" and ", ` ${T("and")} `)}</strong><span className="muted">{T(h.why)}</span></div>
        <p className="tag duty-fresh">{T("From the official rota. This page refreshes every 10 minutes.")}</p>
        {list.length ? (
          <ol className="duty-list">
            {list.map((x, n) => (
              <li key={`${x.am}-${n}`} className="duty-card">
                <div className="duty-top"><div>
                  <h2 style={{ fontSize: 22 }}>{x.t}</h2>
                  <p className="duty-addr">{x.a}</p>
                  {x.near ? <p className="duty-near">{x.near}</p> : null}
                </div></div>
                <div className="duty-actions">
                  {x.ph ? <a className="btn btn-primary" href={`tel:+357${x.ph}`}>{T("Call")} {x.ph.replace(/(\d{2})(\d{6})/, "$1 $2")}</a> : null}
                  <a className="btn btn-ghost" href={dirFor(x)} target="_blank" rel="noopener noreferrer">{T("Map and directions")}</a>
                </div>
              </li>
            ))}
          </ol>
        ) : <div className="empty"><p>{T("The official rota for this date hasn't been published yet.")}</p></div>}
        <p className="tag" style={{ marginTop: 14 }}>{T("After closing time, call the duty pharmacy if you need an urgent prescription. In an emergency, call 112 or 199.")}</p>
      </section>
      {week.some((w) => w.list) ? (
        <section className="wrap" aria-labelledby="h-week">
          <div className="sec-head"><h2 id="h-week">{T("The week ahead")}</h2></div>
          <div className="g-table" style={{ maxWidth: 760 }}>
            <table className="duty-week">
              <thead><tr><th>{T("Day")}</th><th>{T("On duty in")}</th></tr></thead>
              <tbody>
                {week.map((w) => (
                  <tr key={w.iso}>
                    <th scope="row">{day(w.iso, { weekday: "short", day: "numeric", month: "short" })}</th>
                    <td>{w.list ? [...new Set(w.list.map((x) => x.t))].join(", ") : T("Not published yet")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
      <section className="wrap">
        <p className="tag">{T("Rotas can change at short notice. If in doubt, call before you go.")} <a href={DUTY_SOURCE} target="_blank" rel="noopener noreferrer">{T("Source: Ministry of Health, Pharmaceutical Services")}</a>.</p>
        <LangSwitch to={dutyHref(d.id)} label="English" set="en" />
      </section>
    </div>
  );
}
