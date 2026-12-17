import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ogMeta } from "@/lib/og";
import { PageHead } from "@/components/Bits";
import { QuizPlay } from "@/components/QuizClub";
import { MODES, MODE_IDS, type ModeId } from "@/lib/quiz";

type P = { params: Promise<{ mode: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return MODE_IDS.map((mode) => ({ mode })); }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { mode } = await params, m = MODES[mode as ModeId];
  if (!m) return {};
  return { title: `${m.name}: the We Love Cyprus quiz`, description: `${m.line} Free to play, no sign-up, and every answer comes with its source.`, alternates: { canonical: `/quiz/${m.id}` }, openGraph: ogMeta(`/quiz/${m.id}`) };
}

export default async function QuizModePage({ params }: P) {
  const { mode } = await params, m = MODES[mode as ModeId];
  if (!m) notFound();
  return (
    <>
      <PageHead title={m.short} lead={m.line} crumbs={[["Home", "/"], ["Quiz Club", "/quiz"], [m.short]]} />
      <section className="wrap qz-wrap" aria-label={m.name}><QuizPlay mode={m.id} /></section>
    </>
  );
}
