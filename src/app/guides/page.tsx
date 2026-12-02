import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { PageHead } from "@/components/Bits";
import { GUIDES, guideHref } from "@/lib/guides";
import { photoFor } from "@/lib/data";
import { MONTHS } from "@/lib/weather";
import { formatDate } from "@/lib/text";

export const metadata: Metadata = {
  openGraph: ogMeta("/guides"),
  title: "Cyprus travel guides",
  description: "Straight answers for your trip: airports and buses, the best beaches, what to do in each area and what the weather is like each month.",
};

/** Wikimedia serves thumbnails in set widths; 500px fits the card. Our own photos are used as they are. */
function thumb(u: string) {
  if (/\/\d+px-/.test(u)) return u.replace(/\/\d+px-/, "/500px-");
  const o = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w\/\w\w)\/([^/]+)$/.exec(u);
  return o ? `https://upload.wikimedia.org/wikipedia/commons/thumb/${o[1]}/${o[2]}/500px-${o[2]}` : u;
}

export default function GuidesPage() {
  const order = ["Getting around", "Beaches", "Things to do", "Living in Cyprus"];
  const topics = [...new Set(GUIDES.map((g) => g.topic))].sort((a, b) => (order.indexOf(a) + 99 * +(order.indexOf(a) < 0)) - (order.indexOf(b) + 99 * +(order.indexOf(b) < 0)));
  return (
    <>
      <PageHead title="Guides" lead="Straight answers for your trip, checked against official sources." crumbs={[["Home", "/"], ["Guides"]]} />
      <div className="wrap ios-col gd-list">
        {topics.map((t) => {
          const list = GUIDES.filter((g) => g.topic === t);
          return (
            <section key={t} className="ios-sec" aria-labelledby={`h-${t}`}>
              <h2 id={`h-${t}`} className="ios-h">{t} <span className="gd-n">{list.length}</span></h2>
              <ul className="ios-group">
                {list.map((g, i) => {
                  // a photo on the first guide of each topic that has one; the rest stay as quick rows
                  const ph = g.image && list.findIndex((x) => x.image) === i ? photoFor(g.image) : undefined;
                  return (
                    <li key={g.slug}>
                      <Link className={`ios-row gd-row${ph ? " gd-feat" : ""}`} href={guideHref(g.slug)} prefetch={false}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {ph ? <img className="gd-img" src={thumb(ph.u)} alt="" loading="lazy" decoding="async" /> : null}
                        <span className="ios-row-t"><strong>{g.title}</strong><span>{g.minutes} min read · updated {formatDate(g.updated)}</span></span>
                        <span className="ios-chev" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <section className="wrap" aria-labelledby="h-dist">
        <div className="sec-head"><h2 id="h-dist">How far is it?</h2><Link href="/distances">All distances</Link></div>
        <p>Driving distances and times from Larnaca and Paphos airports to every resort, and between all the main towns.</p>
      </section>
      <section className="wrap" aria-labelledby="h-months">
        <div className="sec-head"><h2 id="h-months">Cyprus month by month</h2><Link href="/weather">Weather now</Link></div>
        <ul className="month-links">
          {MONTHS.map((m) => <li key={m}><Link href={`/weather/${m.toLowerCase()}`}>Cyprus in {m}</Link></li>)}
        </ul>
      </section>
    </>
  );
}
