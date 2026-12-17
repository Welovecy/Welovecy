import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ogMeta } from "@/lib/og";
import { PageHead } from "@/components/Bits";
import { ChallengeStart } from "@/components/QuizClub";
import { MODES, RESULT_KEYS, readResultKey, resultFor } from "@/lib/quiz";

/** A shared result: "I scored 7 out of 10, can you beat it?". One page per quiz and score, so each has its own picture. */
type P = { params: Promise<{ key: string; score: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return RESULT_KEYS.flatMap((key) => Array.from({ length: readResultKey(key)!.n + 1 }, (_, score) => ({ key, score: String(score) })));
}
function read(key: string, score: string) {
  const k = readResultKey(key), s = /^\d{1,2}$/.test(score) ? +score : -1;
  return k && s >= 0 && s <= k.n ? { ...k, score: s, m: MODES[k.mode] } : null;
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { key, score } = await params, r = read(key, score);
  if (!r) return {};
  const t = `${r.score} out of ${r.n} on ${r.m.name}. Can you beat it?`;
  return { title: t, description: `${resultFor(r.mode, r.score, r.n).title}. Play the same quiz on We Love Cyprus: free, no sign-up.`, robots: { index: false, follow: true }, openGraph: { ...ogMeta(`/quiz/r/${key}/${r.score}`, t), title: t, url: `/quiz/r/${key}/${r.score}` } };
}
export default async function SharedResult({ params }: P) {
  const { key, score } = await params, r = read(key, score);
  if (!r) notFound();
  const res = resultFor(r.mode, r.score, r.n);
  return (
    <>
      <PageHead title="Can you beat it?" lead={r.m.name} crumbs={[["Home", "/"], ["Quiz Club", "/quiz"], [r.m.short]]} />
      <section className="wrap qz-wrap">
        <div className="qz-play qz-done">
          <div className="qz-result" style={{ ["--tint" as string]: r.m.tint }}>
            <p className="qz-eyebrow">A friend scored</p>
            <div className="qz-big"><b>{r.score}</b>/{r.n}</div>
            <h2 className="qz-title">{res.title}</h2>
            <p className="qz-line">{r.mode === "daily" ? "Today's ten are the same for everyone, and they change at midnight in Cyprus." : "Same questions, same order. Your turn."}</p>
            <div className="qz-share"><ChallengeStart mode={r.mode} n={r.n} score={r.score} /><Link className="btn btn-ghost" href="/quiz">All quizzes</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
