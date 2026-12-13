import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHead } from "@/components/Bits";
import { ogMeta } from "@/lib/og";
import { LOCAL, addedText, getLocal, hostOf, localHref, telHref, whatOf } from "@/lib/local";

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
    openGraph: ogMeta("/local"),
  };
}

export default async function LocalBusiness({ params }: { params: Promise<{ slug: string }> }) {
  const b = getLocal((await params).slug);
  if (!b) notFound();
  const what = whatOf(b);
  const ld = { "@context": "https://schema.org", "@type": "LocalBusiness", name: b.n, description: b.about, telephone: b.phone || undefined, url: b.web || undefined, areaServed: b.area, address: { "@type": "PostalAddress", addressLocality: b.area, addressCountry: "CY" }, image: b.photos.map((p) => `https://www.welovecy.com${p.f}`) };
  return (
    <>
      <AppHead title={b.n} sub={`${what} · ${b.area}`} crumbs={[["Home", "/"], ["Local businesses", "/local"], [b.n, localHref(b.slug)]]} />
      <div className="wrap ios ios-col themep lb">
        {b.photos.length ? (
          <div className="lb-rail" role="group" aria-label={`Photos from ${b.n}`}>
            {b.photos.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.f} src={p.f} width={p.wh[0]} height={p.wh[1]} alt={`${b.n}, photo ${i + 1} of ${b.photos.length}`} loading={i ? "lazy" : "eager"} decoding="async" />
            ))}
          </div>
        ) : null}
        <div className="lb-btns">
          {b.phone ? <a className="btn btn-primary" href={telHref(b.phone)}>Call {b.phone}</a> : null}
          {b.web ? <a className="btn btn-ghost" href={b.web} target="_blank" rel="noopener noreferrer">{hostOf(b.web)} ↗</a> : null}
        </div>
        <section className="ios-sec" aria-labelledby="lb-about">
          <h2 id="lb-about" className="ios-h">In their words</h2>
          <p className="lb-about">{b.about}</p>
        </section>
        <section className="ios-sec" aria-labelledby="lb-facts">
          <h2 id="lb-facts" className="ios-h">Good to know</h2>
          <dl className="ios-group lb-facts">
            <div><dt>What they do</dt><dd>{what}</dd></div>
            <div><dt>Where</dt><dd>{b.area}</dd></div>
            {b.hours ? <div><dt>Hours, as they gave them</dt><dd>{b.hours}. Call to check before you go.</dd></div> : null}
            {b.reviews ? <div><dt>Reviews</dt><dd><a href={b.reviews} target="_blank" rel="noopener noreferrer">See their reviews page ↗</a></dd></div> : null}
          </dl>
        </section>
        <p className="ios-foot">Details supplied by the owner and added on {addedText(b.added)}. We Love Cyprus has not visited or tested this business.</p>
        <p className="lb-own"><Link prefetch={false} href="/list-your-business">Run this business? Update your page ›</Link></p>
        <p className="lb-own"><Link prefetch={false} href="/local">All local businesses ›</Link></p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
