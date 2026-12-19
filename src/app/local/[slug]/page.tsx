import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHead } from "@/components/Bits";
import { ogMeta } from "@/lib/og";
import { ShareButton } from "@/components/ShareButton";
import { directionsTo } from "@/lib/geo";
import { gettingHere } from "@/lib/gettingHere";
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
  const photos = photosOf(b), pt = b.partner;
  const way = b.ll ? gettingHere(b.ll) : null;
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
        {way && b.ll ? (
          <section className="ios-sec" aria-labelledby="lb-way">
            <h2 id="lb-way" className="ios-h">Getting here</h2>
            <dl className="ios-group lb-facts">
              {b.addr ? <div><dt>Address</dt><dd>{b.addr}</dd></div> : null}
              {b.find ? <div><dt>What to look for</dt><dd>{b.find}</dd></div> : null}
              {way.stop ? <div><dt>Nearest bus stop</dt><dd><Link prefetch={false} href={`/buses/stop/${way.stop.id}`}>{way.stop.n}</Link>, about {way.stop.mins} min on foot (estimate)</dd></div> : null}
              {way.drives.map((x) => <div key={x.from}><dt>From {x.from}</dt><dd>About {x.mins} min by car (estimate)</dd></div>)}
            </dl>
            <p className="lb-way-btn"><a className="btn btn-primary" href={directionsTo(b.ll)} target="_blank" rel="noopener noreferrer" data-ev="Map">Open directions</a></p>
          </section>
        ) : null}
        <section className="ios-sec" aria-labelledby="lb-facts">
          <h2 id="lb-facts" className="ios-h">Good to know</h2>
          <dl className="ios-group lb-facts">
            <div><dt>What they do</dt><dd>{what}</dd></div>
            <div><dt>Where</dt><dd>{b.area}</dd></div>
            {b.hours ? <div><dt>{b.hoursFrom ? `Hours, as listed on ${b.hoursFrom}` : b.src ? "Hours, as on their website" : "Hours, as they gave them"}</dt><dd>{b.hours}. Call to check before you go.</dd></div> : null}
            {b.reviews ? <div><dt>Reviews</dt><dd><a href={b.reviews} target="_blank" rel="noopener noreferrer">See their reviews page ↗</a></dd></div> : null}
          </dl>
        </section>
        <p className="ios-foot">{pt && b.src ? `${b.n} is an advertising partner of We Love Cyprus. We wrote this page from their own website, read on ${addedText(b.src.on)}, and the photos are theirs.` : pt ? `${b.n} is an advertising partner of We Love Cyprus. The words and photos on this page are theirs.` : b.src ? `Details from the business's own website, read on ${addedText(b.src.on)}.` : `Details supplied by the owner and added on ${addedText(b.added)}.`} We Love Cyprus has not visited or tested this business.</p>
        <p className="lb-own"><Link prefetch={false} href="/list-your-business">Run this business? Update your page ›</Link></p>
        <p className="lb-own"><Link prefetch={false} href="/local">All local businesses ›</Link></p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
