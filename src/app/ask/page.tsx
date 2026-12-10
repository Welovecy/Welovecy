import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { AppHead } from "@/components/Bits";
import { AskDoor } from "@/components/AskDoor";

export const metadata: Metadata = {
  title: "Ask Aphrodite, the Cyprus guide",
  description: "Ask Cyprus anything: buses, beaches, tonight's duty pharmacy, the weather, what is open this winter. Aphrodite answers from the We Love Cyprus guide.",
  alternates: { canonical: "/ask" },
  openGraph: ogMeta("/ask"),
};

export default function AskPage() {
  return (
    <>
      <AppHead title="Ask Cyprus anything." crumbs={[["Home", "/"], ["Ask Aphrodite"]]} />
      <AskDoor />
    </>
  );
}
