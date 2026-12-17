import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHead } from "@/components/Bits";
import { ogMeta } from "@/lib/og";
import { ShareButton } from "@/components/ShareButton";
import { directionsTo, km, walkMinutes } from "@/lib/geo";
import { BUS } from "@/lib/data";
import { LOCAL, addedText, getLocal, hostOf, localHref, photosOf, telHref, whatOf } from "@/lib/local";

export const dynamicParams = false;
export function generateStaticParams() { return LOCAL.map((b) => ({ slug: b.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = getLocal((await params).slug);
  if (!b) return {};
  const what = whatOf(b);
  return {
    title: `${b.n}, ${b.area}: ${what.toLowerCase()}`,
    description: `${b.about.slice(0, 150).replace(/\s+\S*$/, "")}…`,
    alternates: { canonical: localHref(b.slug) },
    openGraph: ogMeta(localHref(b.slug)),
  };
}

export default async function LocalBusiness({ params }: { params: Promise<{ slug: string }> }) {
  const b = getLocal((await params).slug);
  if (!b) notFound();
  const what = whatOf(b);
  const near = b.ll ? BUS.stops.map((t) => ({ t, d: km(b.ll!, t.ll) })).sort((x, y) => x.d - y.d)[0] : undefined;
  const stop = near && near.d <= 0.8 ? { i: near.t.i, n: near.t.n, d: near.d, routes: near.t.rk.map((k) => k.split("|")[1]).sort((x, y) => parseInt(x) - parseInt(y) || x.localeCompare(y)) } : undefined;
  const photos = photosOf(b), pt = b.partner;
  const ld = { "@context": "https://schema.org", "@type": "LocalBusiness", name: b.n, description: b.about, telephone: b.phone || undefined, url: b.web || undefined, areaServed: b.area, address: { "@type": "PostalAddress", addressLocality: b.area, addressCountry: "CY" }, image: photos.map((p) => `https://www.welovecy.com${p.f}`) };
  return (
    <>
      <AppHead title={b.n} sub={`${what} · ${b.area}`} crumbs={[["Home", "/"], ["Local businesses", "/local"], [b.n, localHref(b.slug)]]} action={<ShareButton title={b.n} />} />
      <div className="wrap ios ios-col themep lb">
        {pt ? <p className="lb-ad"><span className="capsule">Advertising partner</span></p> : null}
        {photos.length ? (
          <div className="lb-rail" role="group" aria-label={`Photos from ${b.n}`}>
            {photos.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.f} src={p.f} width={p.wh[0]} height={p.wh[1]} alt={`${b.n}, photo ${i + 1} of ${photos.length}`} loading={i ? "lazy" : "eager"} decoding="async" />
            ))}
          </div>
        ) : null}
        <div className="lb-btns">
          {b.phone ? <a className="btn btn-primary" href={telHref(b.phone)}>Call {b.phone}</a> : null}
          {b.ll ? <a className="btn btn-ghost" href={directionsTo(b.ll)} target="_blank" rel="noopener noreferrer" data-ev="Map">Directions</a> : null}
          {b.web ? <a className="btn btn-ghost" href={b.web} target="_blank" rel="noopener noreferrer">{hostOf(b.web)} ↗</a> : null}
        </div>
        <section className="ios-sec" aria-labelledby="lb-about">
          <h2 id="lb-about" className="ios-h">{b.src ? "What you'll find" : "In their words"}</h2>
          <p className="lb-about">{b.about}</p>
          {pt?.story?.map((t, i) => <p key={i} className="lb-about">{t}</p>)}
        </section>
        {pt?.offers?.length ? (
          <section className="ios-sec" aria-labelledby="lb-offers">
            <h2 id="lb-offers" className="ios-h">What they offer</h2>
            <div className="lb-offers">
              {pt.offers.map((o) => (
                <div key={o.t} className="lb-offer">
                  <strong>{o.t}</strong>
                  <span>{o.d}</span>
                  {o.href ? <a href={o.href} target="_blank" rel="noopener noreferrer">See it on their site ↗</a> : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}
        {pt?.posts?.length ? (
          <section className="ios-sec" aria-labelledby="lb-posts">
            <h2 id="lb-posts" className="ios-h">From {b.n}</h2>
            {pt.posts.map((x) => (
              <details key={x.date + x.t} className="dfold lb-post">
                <summary className="press"><span><strong>{x.t}</strong><small>{addedText(x.date)}</small></span><span className="ios-chev" aria-hidden="true">›</span></summary>
                <div className="lb-post-in">
                  {x.body.map((t, i) => <p key={i}>{t}</p>)}
                  <p className="lb-by">Written by {b.n.replace(/\.$/, "")}.</p>
                </div>
              </details>
            ))}
          </section>
        ) : null}
        <section className="ios-sec" aria-labelledby="lb-facts">
          <h2 id="lb-facts" className="ios-h">Good to know</h2>
          <dl className="ios-group lb-facts">
            <div><dt>What they do</dt><dd>{what}</dd></div>
            <div><dt>Where</dt><dd>{b.area}</dd></div>
            {b.hours ? <div><dt>{b.src ? "Hours, as on their website" : "Hours, as they gave them"}</dt><dd>{b.hours}. Call to check before you go.</dd></div> : null}
            {b.reviews ? <div><dt>Reviews</dt><dd><a href={b.reviews} target="_blank" rel="noopener noreferrer">See their reviews page ↗</a></dd></div> : null}
          </dl>
        </section>
        {stop ? (
          <section className="ios-sec" aria-labelledby="lb-get">
            <h2 id="lb-get" className="ios-h">Getting here</h2>
            <div className="ios-group">
              <Link prefetch={false} className="ios-row" href={`/buses/stop/${stop.i}`}><span className="ios-row-t"><strong>By bus: {stop.n}</strong><span>About {walkMinutes(stop.d)} min walk from the stop (estimate). Buses {stop.routes.join(", ")}.{b.find ? ` ${b.find}` : ""}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link>
              <a className="ios-row" href={directionsTo(b.ll!)} target="_blank" rel="noopener noreferrer" data-ev="Map"><span className="ios-row-t"><strong>By car or taxi</strong><span>Open directions from where you are.</span></span><span className="ios-chev" aria-hidden="true">›</span></a>
            </div>
          </section>
        ) : null}
        <p className="ios-foot">{pt ? `${b.n} is an advertising partner of We Love Cyprus. The words and photos on this page are theirs.` : b.src ? `Details from the business's own website, read on ${addedText(b.src.on)}.` : `Details supplied by the owner and added on ${addedText(b.added)}.`} We Love Cyprus has not visited or tested this business.</p>
        <p className="lb-own"><Link prefetch={false} href="/list-your-business">Run this business? Update your page ›</Link></p>
        <p className="lb-own"><Link prefetch={false} href="/local">All local businesses ›</Link></p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
