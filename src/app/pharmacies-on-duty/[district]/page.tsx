import type { Metadata } from "next";
import { SendWhatsApp } from "@/components/SendWhatsApp";
import { ogMeta } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DISTRICTS, cyToday, dutyHref, dutyOn, fmtDay, getDistrict } from "@/lib/duty";
import { PageHead } from "@/components/Bits";
import { DutyView } from "@/components/DutyView";
import { JsonLd } from "@/components/JsonLd";
import { absolute } from "@/lib/site";
import { GreekHop, LangSwitch } from "@/components/LangSwitch";

type P = { params: Promise<{ district: string }> };
export const dynamicParams = false;
// The page rebuilds itself every 10 minutes, so "today" rolls over shortly after midnight Cyprus time.
export const revalidate = 600;
export function generateStaticParams() { return DISTRICTS.map((d) => ({ district: d.id })); }

/** Keeps the title under about 65 characters: the brand goes on only when it fits. */
function dutyTitle(name: string, date: string) {
  const t = `Duty pharmacies tonight, ${date}: ${name.replace(/ and /g, ", ")}`;
  return t.length + 17 <= 65 ? `${t} · We Love Cyprus` : t;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = getDistrict((await params).district);
  if (!d) return {};
  return {
    // dated, like the searches people make ("duty pharmacy Paphos tonight"); rebuilt every 10 minutes
    title: { absolute: dutyTitle(d.name, fmtDay(cyToday(), { day: "numeric", month: "short" })) },
    description: `Which pharmacies are open tonight in ${d.name}, from the official Ministry of Health rota. Addresses, phone numbers, directions and today's opening hours.`,
    openGraph: ogMeta(dutyHref(d.id)), alternates: { canonical: dutyHref(d.id), languages: { en: dutyHref(d.id), el: `/el/pharmacies-on-duty/${d.id}` } },
  };
}

export default async function DutyDistrict({ params }: P) {
  const d = getDistrict((await params).district);
  if (!d) notFound();
  const list = dutyOn(d.id, cyToday()) ?? [];
  const ld = {
    "@context": "https://schema.org", "@type": "ItemList", name: `Pharmacies on duty today in ${d.name}`,
    itemListElement: list.map((x, i) => ({
      "@type": "ListItem", position: i + 1,
      item: { "@type": "Pharmacy", name: `Pharmacy in ${x.te}`, address: { "@type": "PostalAddress", streetAddress: x.a, addressLocality: x.te, addressCountry: "CY" }, ...(x.ph ? { telephone: `+357${x.ph}` } : {}), ...(x.i ? { url: absolute(`/listing/${x.i}`) } : {}) },
    })),
  };
  return (
    <>
      <JsonLd data={ld} />
      <PageHead title="Pharmacies tonight" lead={`${d.name} · ${fmtDay(cyToday(), { weekday: "short", day: "numeric", month: "short" })}`} crumbs={[["Home", "/"], ["Essentials", "/essentials"], ["Pharmacies on duty", "/pharmacies-on-duty"], [d.short]]} action={<LangSwitch to={`/el/pharmacies-on-duty/${d.id}`} label="Ελληνικά" set="el" />}>
        <div className="chips" role="navigation" aria-label="Area">
          {DISTRICTS.map((x) => <Link key={x.id} className="chip stay-chip" href={dutyHref(x.id)} aria-current={x.id === d.id ? "page" : undefined}>{x.name}</Link>)}
        </div>
      </PageHead>
      <div className="wrap actions"><SendWhatsApp kind="pharmacy" text={`Pharmacies on duty tonight in ${d.name}.`} /></div>
      <GreekHop to={`/el/pharmacies-on-duty/${d.id}`} />
      <DutyView district={d.id} />
    </>
  );
}
