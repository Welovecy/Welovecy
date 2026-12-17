import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { PageHead } from "@/components/Bits";
import { QuizHub } from "@/components/QuizClub";

export const metadata: Metadata = {
  openGraph: ogMeta("/quiz"),
  title: "Cyprus Quiz Club: a new daily challenge and more",
  description: "How well do you know Cyprus? Ten new questions every day, the same for everyone, plus a pub quiz, fact or fiction, guess the place and more. Free, no sign-up.",
  alternates: { canonical: "/quiz" },
};

export default function QuizPage() {
  return (
    <>
      <PageHead title="Quiz Club" lead="How well do you really know Cyprus? Ten new questions every day." crumbs={[["Home", "/"], ["Explore", "/explore"], ["Quiz Club"]]} />
      <section className="wrap qz-wrap" aria-label="Quizzes"><QuizHub /></section>
    </>
  );
}
