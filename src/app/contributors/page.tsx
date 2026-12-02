import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { CONTRIBUTORS, SPOTS, contributorHref, spotsLeft } from "@/lib/contributors";

export const metadata: Metadata = {
  title: "Founding Contributors",
  description: "The We Love Cyprus community members who share the island's best places, each with their own profile.",
  alternates: { canonical: "/contributors" },
  // indexed once there's someone to show
  robots: CONTRIBUTORS.length ? undefined : { index: false, follow: true },
};

export default function Contributors() {
  const left = spotsLeft();
  return (
    <>
      <AppHead title="Founding Contributors" sub="We Love Cyprus community" crumbs={[["Home", "/"], ["Founding Contributors", "/contributors"]]} />
      <div className="wrap ios ios-col">
        <p className="ios-lead">{SPOTS} people from our community who share Cyprus well. Their photos, their places, their names on every page they&apos;ve shown.</p>
        {CONTRIBUTORS.length ? (
          <section className="ios-sec" aria-labelledby="h-people">
            <h2 id="h-people" className="ios-h">{CONTRIBUTORS.length === 1 ? "1 so far" : `${CONTRIBUTORS.length} so far`}</h2>
            <ul className="ios-group has-icons">
              {CONTRIBUTORS.map((c) => (
                <li key={c.slug}>
                  <Link className="ios-row" href={contributorHref(c.slug)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="ios-ava" src={`${c.avatar}${c.avatar.startsWith("/api/") ? "?w=128" : ""}`} alt="" width={40} height={40} loading="lazy" />
                    <span className="ios-row-t"><strong>{c.name}</strong><span>{c.area} · {c.photos.length} photos</span></span>
                    <span className="capsule gold">No. {String(c.no).padStart(2, "0")}</span>
                    <span className="ios-chev" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {left ? (
          <div className="ios-card ios-spots">
            <span className="capsule gold">{left} of {SPOTS} spots left</span>
            <h2>Post great photos of Cyprus?</h2>
            <p>Get a home for them, with your name on every place they show. Founding numbers are never given out again.</p>
            <Link className="pill-btn press" href="/contribute">Join as a Founding Contributor</Link>
          </div>
        ) : null}
      </div>
    </>
  );
}
