import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Morning } from "@/components/Morning";
import { cyToday } from "@/lib/duty";
import { dayLong, isDay } from "@/lib/morning";
import { ogMeta } from "@/lib/og";

/** A dated door to the morning page, so each day's post has its own link and its own card. It always shows today. */
type P = { params: Promise<{ date: string }> };
export const revalidate = 600;
export const dynamicParams = true;
export function generateStaticParams() { return []; }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { date } = await params;
  if (!isDay(date)) return {};
  return {
    title: `Cyprus this morning, ${dayLong(date)}`,
    description: "The weather in six places, sunrise and sunset, duty pharmacies, fuel, what's on and the latest island updates.",
    alternates: { canonical: "/morning" },
    robots: { index: false, follow: true },
    openGraph: ogMeta(`/morning/${date}`),
  };
}
export default async function MorningDay({ params }: P) {
  const { date } = await params;
  if (!isDay(date)) notFound();
  return <Morning today={cyToday()} />;
}
