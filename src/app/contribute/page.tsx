import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Bits";
import { ContributeForm, type PlaceOpt } from "@/components/ContributeForm";
import { PLACES, POIS, getDest } from "@/lib/data";
import { spotsLeft } from "@/lib/contributors";

export const metadata: Metadata = {
  title: "Become a Founding Contributor",
  description: "Your best photos of Cyprus, on your own profile, credited on the places they show. Twenty founding spots.",
  robots: { index: false, follow: true },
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
    <PageHead
      title="Founding Contributors"
      lead="Your best photos of Cyprus deserve better than a feed that scrolls away. Get your own profile on We Love Cyprus, with your name on every place you've shown."
      crumbs={[["Home", "/"], ["Founding Contributors", "/contributors"], ["Join"]]}
    >
      <div className="cf-why">
        <div><b>Your own page</b><span>All your photos in one place, with a link to share.</span></div>
        <div><b>Your name on the places</b><span>Your photo of a beach or village shows on its page, credited to you.</span></div>
        <div><b>Only twenty</b><span>Founding numbers 1 to 20 are never given out again.</span></div>
      </div>
      <ContributeForm places={places} spots={spotsLeft()} />
      <p className="muted small" style={{ maxWidth: 760 }}>No followers, likes or rankings. Nothing here is paid for. <Link href="/contributors">See the Founding Contributors</Link>.</p>
    </PageHead>
  );
}
