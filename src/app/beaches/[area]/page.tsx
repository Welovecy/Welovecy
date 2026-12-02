import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppHead } from "@/components/Bits";
import { BeachGroups, BeachListLinks } from "@/components/BeachList";
import { AREA_NAME, beachAreas, inArea, rowOf, sortRows } from "@/lib/beachLists";
import { ogMeta } from "@/lib/og";

type P = { params: Promise<{ area: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return beachAreas().map((area) => ({ area })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { area } = await params;
  const name = AREA_NAME[area];
  if (!name) return {};
  const list = inArea(area);
  return {
    title: `Beaches in ${name}`,
    description: `All ${list.length} public beaches in ${name}, Cyprus: ${list.filter((r) => r.bf).length} with Blue Flag status for 2026, plus lifeguards and facilities from the official beach register.`,
    alternates: { canonical: `/beaches/${area}` },
    openGraph: ogMeta(`/beaches/${area}`),
  };
}

export default async function AreaBeaches({ params }: P) {
  const { area } = await params;
  const name = AREA_NAME[area];
  if (!name || !beachAreas().includes(area)) notFound();
  const list = inArea(area);
  const areas = beachAreas().map((d) => ({ d, name: AREA_NAME[d] }));
  return (
    <>
      <AppHead title={`Beaches in ${name}`} sub={`${list.length} beaches · ${list.filter((r) => r.bf).length} Blue Flag`} crumbs={[["Home", "/"], ["Beaches", "/beaches"], [name, `/beaches/${area}`]]} />
      <div className="wrap bl-col">
        <BeachListLinks here={`/beaches/${area}`} areas={areas} />
        <BeachGroups groups={[{ d: area, name: "All beaches", rows: sortRows(list.map(rowOf)) }]} showKids />
        <p className="bl-note">Blue Flag first, then A to Z. &ldquo;Good for kids&rdquo; is based on lifeguards and a sandy shore in the official beach register.</p>
      </div>
    </>
  );
}
