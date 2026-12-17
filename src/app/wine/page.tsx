import type { Metadata } from "next";
import Link from "next/link";
import { NearBar, NearBoot } from "@/components/NearFirst";
import { DEST_CENTRE } from "@/lib/centres";
import { ogMeta } from "@/lib/og";
import { PLACES, WINE_ROUTES, getDest, getPlace, placeHref } from "@/lib/data";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { searchMaps } from "@/lib/geo";

export const metadata: Metadata = {
  openGraph: ogMeta("/wine"), title: "Cyprus wine routes and wineries", description: "The seven official Cyprus wine routes and the wineries on them: tastings, tours, opening hours and how to book.",
  alternates: { canonical: "/wine" },
};

export default function Wine() {
  const onRoute = new Set(WINE_ROUTES.flatMap((r) => r.wineries));
  const count = onRoute.size;
  const off = PLACES.filter((p) => p.cat === "Winery" && !onRoute.has(p.slug));
  return (
    <>
      <AppHead title="Wine routes" sub={`${count} wineries on the seven official routes`} crumbs={[["Home", "/"], ["Things to do", "/things"], ["Wine routes", "/wine"]]} />
      <div className="wrap ios ios-col winep">
        <p className="ios-lead">Mountain villages, family cellars and grapes you won&apos;t find anywhere else. Book tastings ahead, and pick a driver.</p>
        <NearBar by="route" />
        {WINE_ROUTES.map((r, i) => {
          const wineries = r.wineries.map((s) => getPlace(s)).filter((p): p is NonNullable<typeof p> => !!p);
          const places = (r.places ?? []).map((s) => getPlace(s)).filter((p): p is NonNullable<typeof p> => !!p);
          return (
            <section key={r.n} className="ios-sec" aria-labelledby={`w-${i}`} data-near={(r.ll ?? DEST_CENTRE[r.dest]).join(",")}>
              <h2 id={`w-${i}`} className="ios-h">{i + 1}. {r.n} · {getDest(r.dest)?.name}</h2>
              {wineries.length || places.length ? (
                <ul className="ios-group has-icons">
                  {[...wineries, ...places].map((p) => (
                    <li key={p.slug}>
                      <Link prefetch={false} className="ios-row" href={placeHref(p.slug)}>
                        <KindIcon k={p.cat === "Winery" ? "eat" : "sight"} size={40} wine={p.cat === "Winery"} />
                        <span className="ios-row-t"><strong>{p.name}</strong><span>{[(p.loc ?? "").split(",")[0], p.offers?.length ? `${p.offers.length} ${p.offers.length === 1 ? "way" : "ways"} to visit` : p.cat !== "Winery" ? p.cat : ""].filter(Boolean).join(" · ")}</span></span>
                        <span className="ios-chev" aria-hidden="true">›</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="ios-foot">{r.loc}. {r.how} <a href={r.ll ? `https://www.google.com/maps/search/?api=1&query=${r.ll[0]},${r.ll[1]}` : searchMaps(`${r.loc}, Cyprus`)} target="_blank" rel="noopener noreferrer">Open in Maps</a></p>
            </section>
          );
        })}
        {off.length ? (
          <section className="ios-sec" aria-labelledby="w-off">
            <h2 id="w-off" className="ios-h">Away from the routes</h2>
            <ul className="ios-group has-icons">
              {off.map((p) => (
                <li key={p.slug}>
                  <Link prefetch={false} className="ios-row" href={placeHref(p.slug)}>
                    <KindIcon k="eat" size={40} wine />
                    <span className="ios-row-t"><strong>{p.name}</strong><span>{[p.loc, p.offers?.length ? `${p.offers.length} ${p.offers.length === 1 ? "way" : "ways"} to visit` : ""].filter(Boolean).join(" · ")}</span></span>
                    <span className="ios-chev" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="ios-foot">Wineries that are not on one of the seven official routes. Details from each winery.</p>
          </section>
        ) : null}
        <p className="ios-foot">Routes from Visit Cyprus&apos;s official wine routes guide; wineries&apos; hours and tastings from their own pages, checked 3 December 2026.</p>
        <NearBoot />
      </div>
    </>
  );
}
