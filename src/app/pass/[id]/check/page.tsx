import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBusiness } from "@/lib/data";
import { OFFERS, getOffer } from "@/lib/offers";
import { OfferCheck } from "@/components/OfferPass";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return OFFERS.map((o) => ({ id: o.id })); }
export const metadata: Metadata = { title: "Offer check · We Love Cyprus", robots: { index: false, follow: false } };

export default async function Check({ params }: P) {
  const o = getOffer((await params).id);
  const b = o ? getBusiness(o.biz) : undefined;
  if (!o || !b) notFound();
  return <section className="wrap wp-wrap"><OfferCheck offer={o} name={b.n} /></section>;
}
