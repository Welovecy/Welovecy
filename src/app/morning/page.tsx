import type { Metadata } from "next";
import { Morning } from "@/components/Morning";
import { cyToday } from "@/lib/duty";
import { ogMeta } from "@/lib/og";

export const revalidate = 600;
export function generateMetadata(): Metadata {
  return {
    title: "Cyprus this morning: weather, pharmacies, fuel and what's on today",
    description: "One page for today in Cyprus: the weather in six places, sunrise and sunset, duty pharmacies, this week's fuel averages, what's on and the latest island updates.",
    alternates: { canonical: "/morning" },
    openGraph: ogMeta(`/morning/${cyToday()}`),
  };
}
export default function MorningPage() {
  return <Morning today={cyToday()} />;
}
