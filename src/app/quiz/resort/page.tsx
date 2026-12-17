import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { PageHead } from "@/components/Bits";
import { ResortQuiz } from "@/components/QuizClub";

export const metadata: Metadata = {
  title: "Which Cyprus resort are you? A quick quiz",
  description: "Six questions, no wrong answers. Find out whether your Cyprus is Ayia Napa, Protaras, Paphos, Limassol, Larnaca, Polis or the Troodos villages.",
  alternates: { canonical: "/quiz/resort" }, openGraph: ogMeta("/quiz/resort"),
};

export default function ResortPage() {
  return (
    <>
      <PageHead title="Which resort are you?" lead="Six questions. No wrong answers. Just for fun." crumbs={[["Home", "/"], ["Quiz Club", "/quiz"], ["Which resort are you?"]]} />
      <section className="wrap qz-wrap" aria-label="Which Cyprus resort are you?"><ResortQuiz /></section>
    </>
  );
}
