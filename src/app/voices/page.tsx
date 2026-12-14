import type { Metadata } from "next";
import Link from "next/link";
import { getDest } from "@/lib/data";
import { VOICES, voiceHref } from "@/lib/voices";
import { PageHead } from "@/components/Bits";

export const metadata: Metadata = {
  title: "Local voices: the people who know Cyprus",
  description: "The groups, pages and channels run by people who live in Cyprus and share it well. Find the one for your town.",
  alternates: { canonical: "/voices" },
  robots: VOICES.length ? undefined : { index: false, follow: true },
};

export default function Voices() {
  return (
    <>
      <PageHead title="Local voices" lead="Cyprus is best explained by the people who live it. These are the groups and pages worth joining, town by town." crumbs={[["Home", "/"], ["Local voices"]]} />
      <section className="wrap pad-top voices">
        {VOICES.length ? (
          <ul className="ios-group">
            {VOICES.map((v) => (
              <li key={v.slug}>
                <Link prefetch={false} className="ios-row press" href={voiceHref(v.slug)}>
                  <span className="vo-ava" aria-hidden="true">{v.name.slice(0, 1)}</span>
                  <span className="ios-row-t"><strong>{v.name}</strong><span>{v.kind} · {getDest(v.area as never)?.name ?? ""}{v.sample ? " · Sample" : ""}</span></span>
                  <i className="ios-chev" aria-hidden="true">›</i>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="en-msg">The first local voices are joining now.</p>}
        <div className="dcard vo-join">
          <b>Run a Cyprus group, page or channel?</b>
          <span>Get a profile here that sends people to you, and ready posts your members will thank you for. It is free. Write to hello@welovecy.com with your group&apos;s name and the town you cover.</span>
        </div>
      </section>
    </>
  );
}
