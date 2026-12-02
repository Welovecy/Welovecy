import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { ContributeForm, type PlaceOpt } from "@/components/ContributeForm";
import { PLACES, POIS, getDest } from "@/lib/data";
import { spotsLeft } from "@/lib/contributors";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Become a Founding Contributor",
  description: "Your best photos of Cyprus, on your own profile, credited on the places they show. Twenty founding spots.",
  robots: { index: false, follow: true },
  openGraph: ogMeta("/contribute"),
  alternates: { canonical: "/contribute" },
};

export default function Contribute() {
  const seen = new Set<string>();
  const places: PlaceOpt[] = [];
  for (const p of PLACES) { const k = p.name.toLowerCase(); if (seen.has(k)) continue; seen.add(k); places.push({ k: `place-${p.slug}`, n: p.name, t: getDest(p.dest)?.name ?? "" }); }
  for (const r of POIS) {
    if (r.k !== "beach" && r.k !== "sight" && r.k !== "nature") continue;
    const k = r.n.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
    places.push({ k: `${r.k === "beach" ? "beach" : "poi"}-${r.i}`, n: r.n, t: r.tw ?? "" });
  }
  places.sort((a, b) => a.n.localeCompare(b.n));
  return (
    <>
      <AppHead title="Become a Founding Contributor" sub="Only twenty spots" crumbs={[["Home", "/"], ["Founding Contributors", "/contributors"], ["Join", "/contribute"]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">Your best photos of Cyprus deserve better than a feed that scrolls away. Get your own profile, with your name on every place you&apos;ve shown.</p>
        <ul className="ios-group cf2-why">
          <li><div className="ios-row"><span className="cf2-ico" aria-hidden="true">★</span><span className="ios-row-t"><strong>Your own page</strong><span>All your photos in one place, with a link to share.</span></span></div></li>
          <li><div className="ios-row"><span className="cf2-ico" aria-hidden="true">⌖</span><span className="ios-row-t"><strong>Your name on the places</strong><span>Your photo of a beach or village shows on its page, credited to you.</span></span></div></li>
          <li><div className="ios-row"><span className="cf2-ico" aria-hidden="true">20</span><span className="ios-row-t"><strong>Only twenty</strong><span>Founding numbers 1 to 20 are never given out again.</span></span></div></li>
        </ul>
        <ContributeForm places={places} spots={spotsLeft()} />
        <p className="ios-foot">No followers, likes or rankings. Nothing here is paid for. <Link href="/contributors">See the Founding Contributors</Link>.</p>
      </div>
    </>
  );
}
