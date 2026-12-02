import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileView, type PvPlace } from "@/components/ProfileView";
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
  const places = new Map<string, PvPlace>();
  const photos = c.photos.map((p) => {
    const pl = placeOf(p.at, p.where) ?? undefined;
    if (pl?.href) { const x = places.get(pl.href); if (x) x.n++; else places.set(pl.href, { name: pl.name, href: pl.href, n: 1 }); }
    return { u: p.f, w: p.w, h: p.h, cap: p.cap, place: pl };
  });
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", mainEntity: { "@type": "Person", name: c.name, ...(c.ig ? { sameAs: [`https://www.instagram.com/${c.ig}/`] } : {}) }, url: absolute(contributorHref(c.slug)) },
      { "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Founding Contributors", "/contributors"], [c.name, contributorHref(c.slug)]].map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(href) })) },
    ],
  };
  return (
    <>
      <JsonLd data={ld} />
      <ProfileView
        name={c.name} area={c.area} bio={c.bio} ig={c.ig} avatar={c.avatar} badge={badge(c)}
        cover={cover ? { u: cover.f, w: cover.w, h: cover.h } : undefined}
        photos={photos} places={[...places.values()]} url={absolute(contributorHref(c.slug))}
      />
      <div className="wrap pf">
        <p className="ios-foot pf-foot">Founding Contributors are members of our community who share Cyprus well. We check every photo before it shows, and nothing here is paid for. Photos by {c.name}, used with their permission.</p>
        <p className="ios-foot"><Link href="/contributors">All Founding Contributors</Link> · <Link href="/contribute">Become one</Link></p>
      </div>
    </>
  );
}
