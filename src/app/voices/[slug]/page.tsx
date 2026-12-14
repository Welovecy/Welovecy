import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDest } from "@/lib/data";
import { getDistrict } from "@/lib/duty";
import { goingHref } from "@/lib/going";
import { VOICES, getVoice, voiceHref } from "@/lib/voices";
import { AppHead } from "@/components/Bits";
import { ShareButton } from "@/components/ShareButton";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return VOICES.map((v) => ({ slug: v.slug })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const v = getVoice((await params).slug);
  if (!v) return {};
  return { title: `${v.name}, a local voice for ${getDest(v.area as never)?.name ?? "Cyprus"}`, description: v.about, alternates: { canonical: voiceHref(v.slug) }, ...(v.sample ? { robots: { index: false, follow: false } } : {}) };
}

export default async function VoicePage({ params }: P) {
  const v = getVoice((await params).slug);
  if (!v) notFound();
  const d = getDest(v.area as never), district = getDistrict(v.district);
  const since = new Date(`${v.since}T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <AppHead title={v.name} crumbs={[["Home", "/"], ["Local voices", "/voices"], [v.name]]} action={<ShareButton title={v.name} />} />
      <section className="wrap voices vo-page">
        <div className="vo-head">
          <span className="vo-ava is-big" aria-hidden="true">{v.name.slice(0, 1)}</span>
          <p className="vo-kind">{v.kind} · {d?.name}</p>
          <p className="vo-about">{v.about}</p>
          <a className="btn btn-primary press" href={v.link} target="_blank" rel="noopener noreferrer" data-ev="Outbound" data-ev-target={`voice:${v.slug}`}>Join {v.name}</a>
          {v.sample ? <p className="wp-sample">Sample for preview. Not a real group.</p> : null}
        </div>
        {d ? (
          <div className="ios-sec">
            <h2 className="ios-h">{d.name} on We Love Cyprus</h2>
            <ul className="ios-group">
              <li><Link className="ios-row press" href={`/destinations/${d.id}`}><span className="ios-row-t"><strong>The {d.name} guide</strong><span>Beaches, sights and how to get around</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
              <li><Link className="ios-row press" href={goingHref(d.id)}><span className="ios-row-t"><strong>Eat and drink in {d.name}</strong><span>Every licensed place, by cuisine</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
              {district ? <li><Link className="ios-row press" href={`/pharmacies-on-duty/${district.id}`}><span className="ios-row-t"><strong>Pharmacies on duty tonight</strong><span>{district.name}</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li> : null}
            </ul>
          </div>
        ) : null}
        <p className="ios-foot">A local voice since {since}. {v.name} is run by its own admins, not by We Love Cyprus, and nothing here is paid for.</p>
        <p className="ios-foot"><Link href="/voices">All local voices</Link></p>
      </section>
    </>
  );
}
