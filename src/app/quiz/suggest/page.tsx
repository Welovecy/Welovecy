import type { Metadata } from "next";
import { PageHead } from "@/components/Bits";
import { SuggestForm } from "@/components/QuizClub";

export const metadata: Metadata = { title: "Suggest a Cyprus quiz question", description: "Know something about Cyprus we should ask? Send us a question for the Quiz Club.", robots: { index: false, follow: true }, alternates: { canonical: "/quiz/suggest" } };

export default function SuggestPage() {
  return (
    <>
      <PageHead title="Suggest a question" lead="A fact, a funny one, or how Cyprus used to be. We check every one before it goes in." crumbs={[["Home", "/"], ["Quiz Club", "/quiz"], ["Suggest a question"]]} />
      <section className="wrap qz-wrap" aria-label="Suggest a question"><SuggestForm /></section>
    </>
  );
}
