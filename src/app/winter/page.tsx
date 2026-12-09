import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { FESTIVE, FESTIVE_HREF, seasonOver } from "@/lib/festive";
import { POIS, listingHref, poiSub } from "@/lib/data";
import { cyToday, EVENTS, DISTRICT_OF, DISTRICT_LABEL, whenText, type District } from "@/lib/events";
import { isIndoor } from "@/lib/indoor";
import { WINTER, datedWinter, winterDistrict, winterHref, winterLine, type WinterItem } from "@/lib/winter";
import { AppHead } from "@/components/Bits";
import { ComingUp, RainyDay, WinterAsk } from "@/components/WinterClient";

export const metadata: Metadata = {
  openGraph: ogMeta("/winter"),
  title: "This winter in Cyprus",
  description: "Christmas villages and markets, snow on Troodos, what to do when it rains, and the holidays that close things, December to March.",
};

const AREAS: Exclude<District, "all">[] = ["nicosia", "limassol", "larnaca", "paphos", "famagusta"];

function Item({ w }: { w: WinterItem }) {
  const h = winterHref(w), line = winterLine(w);
  const body = (
    <span className="wn-t">
      <b>{w.n.replace(/: bank holiday$/, "")}</b>
      <span>{[w.town === "Republic-wide" ? "" : w.town, w.times.join(", ")].filter(Boolean).join(" · ")}</span>
      {line ? <span className="wn-why">{line}</span> : null}
    </span>
  );
  return <li>{h.external ? <a className="wn-row" href={h.href} target="_blank" rel="noopener noreferrer" data-ev="Outbound">{body}</a> : <Link className="wn-row" href={h.href}>{body}</Link>}</li>;
}

export default function Winter() {
  const villages = EVENTS.filter((e) => e.type === "christmas").sort((a, b) => a.name.localeCompare(b.name));
  const of = (c: WinterItem["cat"]) => WINTER.filter((w) => w.cat === c);
  const holidays = of("life").filter((w) => w.start).sort((a, b) => a.start!.localeCompare(b.start!));
  const rules = of("life").filter((w) => !w.start && !w.rec);
  const rain = AREAS.map((d) => ({
    id: d, label: DISTRICT_LABEL[d],
    items: [
      ...POIS.filter((r) => isIndoor(r.cat) && DISTRICT_OF[r.d] === d).sort((a, b) => a.n.localeCompare(b.n))
        .map((r) => ({ key: r.i, n: r.n, sub: [poiSub(r), r.tw].filter(Boolean).join(" · "), href: listingHref(r.i), external: false })),
      ...of("rain").filter((w) => !w.rec && winterDistrict(w) === d && !POIS.some((r) => isIndoor(r.cat) && r.n.toLowerCase() === w.n.toLowerCase()))
        .map((w) => ({ key: w.id, n: w.n, sub: [w.town, w.times.length ? "winter hours on the official page" : ""].filter(Boolean).join(" · "), href: w.src.u, external: true })),
    ],
  })).filter((a) => a.items.length);
  const sources = [...new Map(WINTER.map((w) => [w.src.u, w.src])).values()];
  return (
    <div className="app-page">
      <AppHead title="This winter" sub="1 December to 31 March" crumbs={[["Home", "/"], ["This winter"]]} />
      <div className="wrap wn-wrap">
        <p className="wn-lead">Christmas villages, snow on Troodos and plenty to do when it rains. Everything here is checked against its official source.</p>

        <section aria-labelledby="h-soon">
          <h2 id="h-soon" className="sheet-h">Coming up</h2>
          <ComingUp items={datedWinter()} built={cyToday()} />
        </section>

        {seasonOver() ? null : (
          <section aria-labelledby="h-fest">
            <h2 id="h-fest" className="sheet-h">Christmas and New Year at hotels</h2>
            <ul className="wn-list"><li><Link className="wn-row" href={FESTIVE_HREF}><span className="wn-t"><b>Dinners, lunches and festive stays</b><span>{FESTIVE.hotels.length} hotels, from each hotel&apos;s own brochure</span></span></Link></li></ul>
          </section>
        )}

        <section aria-labelledby="h-villages">
          <h2 id="h-villages" className="sheet-h">Christmas villages and markets</h2>
          <ul className="wn-list">
            {villages.map((e) => (
              <li key={e.id}><Link className="wn-row" href={`/explore/events#${e.id}`}><span className="wn-t"><b>{e.name}</b><span>{[e.town, whenText(e)].join(" · ")}</span>{e.recurrence ? <span className="wn-why">{e.recurrence}</span> : null}</span><span className="chev" aria-hidden="true">›</span></Link></li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="h-rain">
          <h2 id="h-rain" className="sheet-h">When it rains</h2>
          <RainyDay areas={rain} />
        </section>

        {of("snow").length ? (
          <section aria-labelledby="h-snow">
            <h2 id="h-snow" className="sheet-h">Snow on Troodos</h2>
            <ul className="wn-list">{of("snow").map((w) => <Item key={w.id} w={w} />)}</ul>
            <p className="hint">Mountain roads can close in snow. <Link href="/weather">Check the weather</Link> before you drive up.</p>
          </section>
        ) : null}

        <section aria-labelledby="h-out">
          <h2 id="h-out" className="sheet-h">Outdoors and food</h2>
          <ul className="wn-list">{[...of("walks"), ...of("food").filter((w) => !w.start), ...of("carnival").filter((w) => !w.start)].map((w) => <Item key={w.id} w={w} />)}</ul>
        </section>

        <section aria-labelledby="h-hol">
          <h2 id="h-hol" className="sheet-h">Holidays and closures</h2>
          <ul className="wn-list">
            {holidays.map((w) => (
              <li key={w.id}><a className="wn-row" href={w.src.u} target="_blank" rel="noopener noreferrer"><span className="wn-t"><b>{w.n.replace(/: bank holiday$/, "")}</b><span>{whenText({ start: w.start!, end: w.end ?? undefined } as Parameters<typeof whenText>[0])} · bank holiday</span></span></a></li>
            ))}
            {rules.map((w) => <Item key={w.id} w={w} />)}
          </ul>
          <p className="hint">Archaeological sites and museums keep shorter winter hours. Each place page shows its own.</p>
        </section>

        <section className="ask-about" aria-labelledby="h-wask">
          <p id="h-wask" className="ask-about-h">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/aphrodite-96.webp" alt="" width={34} height={34} />
            <span><b>Ask Aphrodite</b><small>Our AI guide to Cyprus</small></span>
          </p>
          <WinterAsk />
        </section>

        <details className="about-info wn-src">
          <summary><span>Where this comes from</span></summary>
          <div className="ai-body"><ul>{sources.map((s) => <li key={s.u}><a href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a></li>)}</ul></div>
        </details>
      </div>
    </div>
  );
}
