import type { Metadata } from "next";
import Link from "next/link";
import { DESTINATIONS, getBusiness, listingHref } from "@/lib/data";
import { DEST_CENTRE } from "@/lib/centres";
import { OFFERS, untilText, whenText } from "@/lib/offers";
import { PageHead } from "@/components/Bits";
import { NearBar, NearBoot } from "@/components/NearFirst";

export const metadata: Metadata = {
  title: "We Love Cyprus offers: restaurant deals across the island",
  description: "Offers set by restaurants across Cyprus for We Love Cyprus visitors. Open your pass, show it at the table, and the offer comes off your bill.",
  alternates: { canonical: "/offers" },
  robots: OFFERS.length ? undefined : { index: false, follow: true },
};

export default function Offers() {
  const rows = OFFERS.map((o) => ({ o, b: getBusiness(o.biz) })).filter((x): x is { o: (typeof OFFERS)[number]; b: NonNullable<ReturnType<typeof getBusiness>> } => !!x.b);
  const groups = DESTINATIONS.map((d) => ({ d, list: rows.filter((r) => r.b.d === d.id) })).filter((g) => g.list.length);
  return (
    <>
      <PageHead title="Offers" lead="Good tables, kinder bills. Every offer here is set by the restaurant itself, for We Love Cyprus visitors." crumbs={[["Home", "/"], ["Eat and drink", "/eat-drink"], ["Offers"]]} />
      <section className="wrap pad-top offers">
        <ol className="offers-how">
          <li><b>Pick a place.</b> See what it offers and when.</li>
          <li><b>Open your pass.</b> No account, nothing to download.</li>
          <li><b>Show it at the table.</b> They scan it and the offer comes off your bill.</li>
        </ol>
        {groups.length ? (
          <div className="ios near-offers">
            <NearBar />
            {groups.map(({ d, list }) => (
              <div className="ios-sec" key={d.id} data-near={DEST_CENTRE[d.id].join(",")}>
                <h2 className="ios-h">{d.name}</h2>
                <ul className="ios-group">
                  {list.map(({ o, b }) => (
                    <li key={o.id}>
                      <Link prefetch={false} className="ios-row press" href={listingHref(b.i)}>
                        <span className="ios-row-t"><strong>{b.n}</strong><span><em className="offer-em">{o.title}</em> · {whenText(o)} · {untilText(o)}{o.sample ? " · Sample" : ""}</span></span>
                        <i className="ios-chev" aria-hidden="true">›</i>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <NearBoot />
          </div>
        ) : <p className="en-msg">The first offers are on their way. Check back soon.</p>}
        <p className="ios-foot">Each offer is the restaurant&apos;s own and it has the final word. Offers cannot be combined, and they end on the date shown.</p>
        <Link className="dcard" href="/list-your-business"><b>Run a restaurant?</b><span>Add your offer. It is free, and you choose the days and hours.</span><i aria-hidden="true">›</i></Link>
      </section>
    </>
  );
}
