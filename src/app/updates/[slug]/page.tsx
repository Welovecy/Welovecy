import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Bits";
import { JsonLd } from "@/components/JsonLd";
import { ShareUpdate, StatusPill, UpdateTile } from "@/components/Updates";
import { UPDATES, card, getUpdate, liveUpdates } from "@/lib/updates";
import { CATEGORY_LABEL, REGION_LABEL, STATUS_NOTE, isExpired, stamp, updateHref } from "@/lib/updatesMeta";
import { ogImage, ogMeta } from "@/lib/og";
import { absolute, SITE_NAME } from "@/lib/site";
import { FestiveGuide } from "@/components/Festive";
import { FESTIVE, cyDate } from "@/lib/festive";

export const revalidate = 600;
export function generateStaticParams() { return UPDATES.map((u) => ({ slug: u.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const u = getUpdate((await params).slug);
  if (!u) return {};
  const href = updateHref(u.slug);
  return {
    title: u.title, description: u.summary, alternates: { canonical: href },
    openGraph: { ...ogMeta(href), type: "article", title: u.title, description: u.summary, publishedTime: u.published, modifiedTime: u.updated },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export default async function UpdatePage({ params }: { params: Promise<{ slug: string }> }) {
  const u = getUpdate((await params).slug);
  if (!u) notFound();
  const href = updateHref(u.slug);
  const ended = isExpired(u);
  const more = liveUpdates().filter((x) => x.slug !== u.slug).slice(0, 3);
  const ld = {
    "@context": "https://schema.org", "@type": "NewsArticle", headline: u.title, description: u.summary,
    datePublished: u.published, dateModified: u.updated, mainEntityOfPage: absolute(href),
    image: [absolute(u.image ?? ogImage(href))],
    author: { "@type": "Organization", name: SITE_NAME, url: absolute("/") },
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absolute("/icons/icon-512.png") } },
  };
  const where = u.regions.includes("all") ? "All of Cyprus" : u.regions.map((r) => REGION_LABEL[r as keyof typeof REGION_LABEL]).join(", ");
  return (
    <article className="up-art">
      <JsonLd data={ld} />
      <div className="wrap up-head">
        <Crumbs items={[["Home", "/"], ["Island Updates", "/updates"], [u.title]]} />
        <p className="up-meta"><StatusPill s={u.status} /><span>{CATEGORY_LABEL[u.category]}</span><span aria-hidden="true">·</span><span>{where}</span></p>
        <h1 className="up-title">{u.title}</h1>
        <p className="xmas-lead">{u.summary}</p>
        <p className="up-times">Published {stamp(u.published)}{u.updated !== u.published ? ` · Updated ${stamp(u.updated)}` : ""}</p>
        <ShareUpdate slug={u.slug} title={u.title} caption={u.caption} />
      </div>
      {u.image ? (
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="up-hero" src={u.image} alt={u.alt ?? ""} width={1600} height={900} fetchPriority="high" />
        </div>
      ) : null}
      <div className="wrap up-body">
        {ended && u.slug !== FESTIVE.slug ? <div className="notice" role="status"><strong>This has ended</strong><p>Kept for reference. It no longer shows on our pages or in Aphrodite&apos;s answers.</p></div> : null}
        <p className="up-status-note"><b>Status:</b> {STATUS_NOTE[u.status]}</p>
        {u.who ? <p className="up-who">{u.who}</p> : null}
        {u.slug === FESTIVE.slug ? <FestiveGuide built={cyDate()} /> : null}
        {u.slug === FESTIVE.slug && ended ? null : <div className="prose g-prose" dangerouslySetInnerHTML={{ __html: u.html }} />}
        {u.related.length ? (
          <div className="up-related">
            <p className="eyebrow">On our site</p>
            <ul>{u.related.map((r) => <li key={r.h}><Link href={r.h}>{r.t} <span aria-hidden="true">›</span></Link></li>)}</ul>
          </div>
        ) : null}
        <div className="sources">
          <strong>Sources</strong>
          {u.sources.map((s) => <a key={s.u} href={s.u} target="_blank" rel="noopener noreferrer">{s.t}{s.date ? ` (${new Date(s.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })})` : ""}</a>)}
          <span>Written by We Love Cyprus from these sources. Spotted something out of date? Email hello@welovecy.com.</span>
        </div>
      </div>
      {more.length ? (
        <section className="wrap up-more" aria-labelledby="h-more">
          <div className="sec-head"><h2 id="h-more">More Island Updates</h2><Link href="/updates">See all</Link></div>
          <div className="up-list">{more.map((x) => <UpdateTile key={x.slug} u={card(x)} compact />)}</div>
        </section>
      ) : null}
    </article>
  );
}
