import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDest } from "@/lib/data";
import { getDistrict } from "@/lib/duty";
import { VOICES, getVoice, kitFor, voiceHref } from "@/lib/voices";
import { PageHead } from "@/components/Bits";
import { KitCard } from "@/components/KitCard";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return VOICES.map((v) => ({ slug: v.slug })); }
export const metadata: Metadata = { title: "Your share kit · We Love Cyprus", robots: { index: false, follow: false } };

export default async function Kit({ params }: P) {
  const v = getVoice((await params).slug);
  if (!v) notFound();
  const posts = kitFor(v, getDest(v.area as never)?.name ?? "Cyprus", getDistrict(v.district)?.name ?? "your district");
  return (
    <>
      <PageHead title="Your share kit" lead={`Ready posts for ${v.name}. Copy one, paste it in your group, done. Every link is yours, so we can tell you how many people you sent.`} crumbs={[["Home", "/"], ["Local voices", "/voices"], [v.name, voiceHref(v.slug)], ["Share kit"]]} />
      <section className="wrap pad-top kit">
        <ol className="offers-how">
          <li><b>Pick a post.</b> Each one is true every day, so there is nothing to check.</li>
          <li><b>Copy and paste.</b> Change the words if you like. Keep the link as it is.</li>
          <li><b>We count the visits.</b> You get your numbers every month.</li>
        </ol>
        {posts.map((p) => <KitCard key={p.id} post={p} voice={v.slug} />)}
        <p className="ios-foot">These posts are free to use and nothing is paid for them. If that ever changes for you, your posts about us must say so.</p>
      </section>
    </>
  );
}
