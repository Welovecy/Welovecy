import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { ogMeta } from "@/lib/og";
import { LOCAL, localGroups, localHref, whatOf } from "@/lib/local";

export const metadata: Metadata = {
  title: "Local businesses in Cyprus, in their own words",
  description: "Businesses across Cyprus that have added themselves to We Love Cyprus: what they do, where they are and how to reach them. Free for every genuine local business.",
  alternates: { canonical: "/local" },
  openGraph: ogMeta("/local"),
};

export default function Local() {
  const groups = localGroups();
  return (
    <>
      <AppHead title="Local businesses" sub="In their own words" crumbs={[["Home", "/"], ["Local businesses", "/local"]]} />
      <div className="wrap ios ios-col themep lb">
        <p className="ios-lead">Businesses around the island that have added themselves to the guide. Each page is written by the owner, so you hear it from them.</p>
        {groups.map(([name, list]) => (
          <section key={name} className="ios-sec" aria-label={name}>
            <h2 className="ios-h">{name}</h2>
            <div className="ios-group">
              {list.map((b) => (
                <Link key={b.slug} prefetch={false} href={localHref(b.slug)} className="ios-row press">
                  <span className="lb-dot" aria-hidden="true">{b.n.slice(0, 1)}</span>
                  <span className="ios-row-t"><strong>{b.n}</strong><span>{[b.partner ? "Advertising partner" : "", b.kind === "Something else" ? whatOf(b) : "", b.area].filter(Boolean).join(" · ")}</span></span>
                  <span className="ios-chev" aria-hidden="true">›</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <section className="lb-add" aria-label="Add your business">
          <h2>Run a business in Cyprus?</h2>
          <p>Add it here. It&apos;s free, and it takes about three minutes.</p>
          <Link className="btn btn-primary" href="/list-your-business">Add my business</Link>
        </section>
        <p className="ios-foot">{LOCAL.length === 1 ? "One business so far." : `${LOCAL.length} businesses so far.`} Details on each page are supplied by the owner and checked by a person before they appear. We list genuine businesses operating in the Republic of Cyprus. We do not list gambling, adult services or investment schemes.</p>
      </div>
    </>
  );
}
