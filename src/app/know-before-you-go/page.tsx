import { ogMeta } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { FoldRow } from "@/components/More";
import { PageHead } from "@/components/Bits";
import { formatDate } from "@/lib/text";
import { KNOW_CHECKED, KNOW_SECTIONS, factsIn } from "@/lib/knowledge";

export const metadata: Metadata = { openGraph: ogMeta("/know-before-you-go"),
  title: "Know before you go",
  description: "Passports, health cards, heat, lifeguards, drones, e-scooters, shop hours, roaming and the best time to visit the Republic of Cyprus. Every fact with its source.",
  alternates: { canonical: "/know-before-you-go" },
};

export default function KnowBeforeYouGo() {
  return (
    <>
      <PageHead title="Know before you go" lead="The rules and facts worth knowing before you land. Open a subject; each fact comes with its source." crumbs={[["Home", "/"], ["Practical info", "/practical"], ["Know before you go"]]} />
      <section className="wrap pad-top know">
        <div className="dfolds">
          {KNOW_SECTIONS.map((s) => {
            const facts = factsIn(s.id);
            if (!facts.length || s.own) return null;
            return (
              <FoldRow key={s.id} id={s.id} title={s.title} sub={s.lead}>
                <div className="know-list">
                  {facts.map((f) => (
                    <div key={f.id} id={f.id} className="know-fact">
                      <p>{f.t}</p>
                      <p className="tag">
                        {f.src.map((x, i) => (
                          <span key={x.u}>{i ? " · " : "Source: "}<a href={x.u} target="_blank" rel="noopener noreferrer">{x.t}</a></span>
                        ))}
                      </p>
                    </div>
                  ))}
                </div>
                {s.id === "health" ? <p className="small"><Link href="/practical#emergency">All emergency and help numbers</Link> · <Link href="/pharmacies-on-duty">Pharmacies on duty tonight</Link></p> : null}
                {s.id === "when" ? <p className="small"><Link href="/weather">Weather and sea temperature month by month</Link></p> : null}
              </FoldRow>
            );
          })}
        </div>
        <ul className="ios-group" style={{ marginTop: 20 }}>
          {KNOW_SECTIONS.filter((s) => s.own).map((s) => <li key={s.id}><Link className="ios-row press" href={s.own!}><span className="ios-row-t"><strong>{s.title}</strong><span>{s.lead}</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>)}
        </ul>
      </section>
      <section className="wrap">
        <p className="tag">Our guide covers the Republic of Cyprus. Rules change, so for entry rules always check your own government&apos;s travel advice before you go.</p>
        <p className="tag">Last checked: {formatDate(KNOW_CHECKED)}</p>
      </section>
    </>
  );
}
