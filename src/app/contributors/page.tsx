import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Bits";
import { CONTRIBUTORS, SPOTS, badge, contributorHref, spotsLeft } from "@/lib/contributors";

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
    <PageHead title="Founding Contributors" lead={`${SPOTS} people from our community who share Cyprus well. Their photos, their places, their names on every page they've shown.`} crumbs={[["Home", "/"], ["Founding Contributors"]]}>
      {CONTRIBUTORS.length ? (
        <ul className="rows" style={{ maxWidth: 760 }}>
          {CONTRIBUTORS.map((c) => (
            <li key={c.slug}>
              <Link className="row" href={contributorHref(c.slug)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="row-img" src={c.avatar} alt="" width={52} height={52} style={{ borderRadius: "50%" }} loading="lazy" />
                <span className="rowtxt"><strong>{c.name}</strong><span>{c.area} · {badge(c).replace("Founding Contributor · ", "")}</span></span>
                <span className="chev" aria-hidden="true">›</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {left ? (
        <div className="panel" style={{ maxWidth: 760 }}>
          <h2 style={{ fontSize: 24 }}>{left} of {SPOTS} spots left</h2>
          <p className="muted">If you post great photos of Cyprus, this is a home for them, with your name on every place they show.</p>
          <Link className="btn btn-primary" href="/contribute">Join as a Founding Contributor</Link>
        </div>
      ) : null}
    </PageHead>
  );
}
