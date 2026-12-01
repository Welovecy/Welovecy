import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareProfile } from "@/components/Contributors";
import { CONTRIBUTORS, badge, contributorHref, coverOf, getContributor, placeOf } from "@/lib/contributors";
import { ogMeta } from "@/lib/og";
import { absolute } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return CONTRIBUTORS.map((c) => ({ slug: c.slug })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getContributor((await params).slug);
  if (!c) return {};
  return {
    title: `${c.name}'s Cyprus`,
    description: `${c.bio || `Photos of Cyprus by ${c.name}`}. ${badge(c)} on We Love Cyprus.`,
    alternates: { canonical: contributorHref(c.slug) },
    openGraph: ogMeta(contributorHref(c.slug)),
  };
}

export default async function ContributorPage({ params }: P) {
  const c = getContributor((await params).slug);
  if (!c) notFound();
  const cover = coverOf(c);
  const seen = new Map<string, { name: string; href: string }>();
  for (const p of c.photos) { const pl = placeOf(p.at, p.where); if (pl?.href) seen.set(pl.href, { name: pl.name, href: pl.href }); }
  const ld = { "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: { "@type": "Person", name: c.name, ...(c.ig ? { sameAs: [`https://www.instagram.com/${c.ig}/`] } : {}) }, url: absolute(contributorHref(c.slug)) };
  return (
    <>
      <JsonLd data={ld} />
      <div className="cp-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover ? <img src={cover.f} alt="" width={cover.w} height={cover.h} fetchPriority="high" /> : null}
      </div>
      <div className="wrap cp">
        <div className="cp-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cp-avatar" src={c.avatar} alt={c.name} width={96} height={96} />
          <div>
            <h1 className="cp-name">{c.name}</h1>
            <p className="cp-area">{c.area}</p>
          </div>
        </div>
        <span className="cp-badge">{badge(c)}</span>
        {c.bio ? <p className="cp-bio">{c.bio}</p> : null}
        <div className="cp-acts">
          <ShareProfile url={absolute(contributorHref(c.slug))} name={c.name} />
          {c.ig ? <a className="btn btn-ghost" href={`https://www.instagram.com/${c.ig}/`} target="_blank" rel="noopener noreferrer">Instagram</a> : null}
        </div>

        <h2 className="cp-h">Their Cyprus</h2>
        <ul className="cp-grid">
          {c.photos.map((p) => {
            const pl = placeOf(p.at, p.where);
            const img = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.f} alt={[pl?.name, p.cap].filter(Boolean).join(": ") || `Photo by ${c.name}`} width={p.w} height={p.h} loading="lazy" decoding="async" />
                <span className="cp-pl">{pl?.name}</span>
                {p.cap ? <span className="cp-cap">{p.cap}</span> : null}
              </>
            );
            return <li key={p.f}>{pl?.href ? <Link prefetch={false} href={pl.href}>{img}</Link> : <div>{img}</div>}</li>;
          })}
        </ul>

        {c.tips?.length ? (
          <>
            <h2 className="cp-h">Their tips</h2>
            <ul className="cp-tips">
              {c.tips.map((t, i) => {
                const pl = placeOf(t.at, t.where);
                return (
                  <li key={i}>
                    {pl ? <span className="muted small">{pl.href ? <Link href={pl.href}>{pl.name}</Link> : pl.name}</span> : null}
                    <p>&ldquo;{t.t}&rdquo;</p>
                    <span className="cp-ok">Checked by We Love Cyprus · {new Date(t.checked + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        {seen.size ? (
          <>
            <h2 className="cp-h">Seen on</h2>
            <div className="chips">{[...seen.values()].map((s) => <Link key={s.href} className="chip" href={s.href}>{s.name}</Link>)}</div>
          </>
        ) : null}

        <p className="cp-foot">Founding Contributors are members of our community who share Cyprus well. We check every photo before it shows, and nothing here is paid for. Photos by {c.name}, used with their permission.</p>
        <p className="cp-more"><Link href="/contributors">All Founding Contributors</Link> · <Link href="/contribute">Become one</Link></p>
      </div>
    </>
  );
}
