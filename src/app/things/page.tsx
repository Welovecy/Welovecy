import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { INTERESTS } from "@/lib/data";
import { PageHead } from "@/components/Bits";

export const metadata: Metadata = {
  openGraph: ogMeta("/things"), title: "Things to do in Cyprus", description: "Beaches, nature, culture, food and wine, villages and family days out." };

export default function Things() {
  return (
    <>
      <PageHead title="Things to do" lead="Start with what you love. We'll show you where to find it." crumbs={[["Home", "/"], ["Things to do"]]} />
      <section className="wrap pad-top">
        <div className="grid">
          {INTERESTS.map((i) => <Link key={i.id} className="card panel" style={{ gap: 6 }} href={`/things/${i.id}`}><h3>{i.name}</h3><p>{i.line}</p></Link>)}
          <Link className="card panel" style={{ gap: 6 }} href="/unesco"><h3>UNESCO World Heritage</h3><p>Paphos, Choirokoitia and the ten painted churches of Troodos</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/wine"><h3>Wine routes</h3><p>All seven official routes, with wineries worth the drive</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/makers"><h3>Made in the village</h3><p>Halloumi, clay, lace and honey, from the people who make them</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/adventure"><h3>Adventure parks</h3><p>Rope parks, ziplines and climbing in the pines</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/horse-riding"><h3>Horse riding</h3><p>Lessons, trail rides and ponies for the little ones</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/spa-days"><h3>Spa days</h3><p>A hammam, mountain springs and hotel day passes</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/partners/stardust-variety-show" data-ev="Partner shown" data-ev-target="stardust-variety-show:things"><h3>A night at the show</h3><p>Stardust: comedy, costumes and dinner, with the coach back. Advertising partner</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/today"><h3>What shall we do today?</h3><p>A day planned from where you&apos;re staying, in one tap</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/water-sports"><h3>Water sports</h3><p>Jet skis, parasailing and kitesurfing, beach by beach</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/boat-trips"><h3>Boat trips</h3><p>Blue Lagoon swims, sunset cruises and glass-bottom boats</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/indoor-fun"><h3>Indoor fun</h3><p>Soft play, bowling and trampolines for rain or heat</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/stargazing"><h3>Stargazing</h3><p>A planetarium, and telescopes under Troodos skies</p></Link>
          <Link className="card panel" style={{ gap: 6 }} href="/golf"><h3>Golf</h3><p>Five championship courses and ranges for beginners</p></Link>
        </div>
      </section>
    </>
  );
}
