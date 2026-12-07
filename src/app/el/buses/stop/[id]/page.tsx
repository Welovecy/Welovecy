import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BUS, getBusStop } from "@/lib/data";
import { directionsTo } from "@/lib/geo";
import { NextBuses } from "@/components/NextBuses";
import { LangSwitch } from "@/components/LangSwitch";
import { headsFor } from "@/lib/stopDir";
import { tr } from "@/lib/el";
import { townOf } from "@/lib/towns";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = true;
export function generateStaticParams() { return []; }

/** Greek names for final stops, from the official Greek stop names. Intercity ends are shown as the town. */
let greek: Map<string, string> | null = null;
const greekName = (en: string) => {
  if (!greek) greek = new Map(BUS.stops.filter((s) => s.g).map((s) => [s.n, s.g as string]));
  const town = townOf(en);
  return town ? tr("el", town) : greek.get(en) ?? en;
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = getBusStop((await params).id);
  return s ? { title: `${s.g || s.n}: ${tr("el", "Next buses").toLowerCase()}`, robots: { index: false }, alternates: { languages: { en: `/buses/stop/${s.i}`, el: `/el/buses/stop/${s.i}` } } } : {};
}

/** The bus stop page in Greek: the next buses first, and little else. This is where a sticker on the stop lands for a phone set to Greek. */
export default async function BusStopPageEl({ params }: P) {
  const s = getBusStop((await params).id);
  if (!s) notFound();
  const heads = headsFor(s.i);
  const top = heads.slice(0, 3).map(greekName);
  const to = !top.length ? tr("el", "Last stop: buses end their journey here")
    : `${tr("el", "Towards")} ${top.length > 1 ? `${top.slice(0, -1).join(", ")} ${tr("el", "and")} ${top.at(-1)}` : top[0]}`;
  const names = Object.fromEntries(heads.map((h) => [h, greekName(h)]));
  return (
    <div lang="el" className="stop-el">
      <div className="wrap">
        <div className="around-head">
          <p className="eyebrow">{tr("el", "Bus stop")}{s.g && s.g !== s.n ? ` · ${s.n}` : ""}</p>
          <h1>{s.g || s.n}</h1>
          <p className="stop-dir big">{to}</p>
          <LangSwitch to={`/buses/stop/${s.i}`} label="English" set="en" />
        </div>
      </div>
      <section className="wrap nb-sec" aria-labelledby="h-next">
        <h2 id="h-next" style={{ fontSize: 28, marginBottom: 8 }}>{tr("el", "Next buses")}</h2>
        <NextBuses ids={[s.i]} limit={6} lang="el" names={names} />
        <p className="nb-note" style={{ marginTop: 6 }}>{tr("el", "Times refresh by themselves every 30 seconds.")}</p>
        <div className="actions" style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a className="btn btn-primary" href={directionsTo(s.ll)} target="_blank" rel="noopener noreferrer">{tr("el", "Walking directions")}</a>
          <Link className="btn btn-ghost" href={`/buses/stop/${s.i}`}>{tr("el", "More about this stop (in English)")}</Link>
        </div>
      </section>
    </div>
  );
}
