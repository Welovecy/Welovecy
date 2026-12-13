import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBusiness, getDest, listingHref } from "@/lib/data";
import { OFFERS, getOffer } from "@/lib/offers";
import { OfferPass } from "@/components/OfferPass";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return OFFERS.map((o) => ({ id: o.id })); }
export const metadata: Metadata = { title: "Your We Love Cyprus pass", robots: { index: false, follow: false } };

export default async function Pass({ params }: P) {
  const o = getOffer((await params).id);
  const b = o ? getBusiness(o.biz) : undefined;
  if (!o || !b) notFound();
  return <section className="wrap wp-wrap"><OfferPass offer={o} name={b.n} area={getDest(b.d)?.name ?? ""} listing={listingHref(b.i)} /></section>;
}
