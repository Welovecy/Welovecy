"use client";
import { useEffect, useState } from "react";
import { openAphrodite } from "@/components/Ask";
import { askQuestion } from "@/lib/askLink";

const EXAMPLES = ["What is open in Protaras this winter?", "What is the weather like in February?", "How do I get from Larnaca Airport to Ayia Napa?", "Where is the duty pharmacy tonight?", "What shall we do today?", "Which beach is best for small children?"];

/** The page behind a shared question: shows it, and opens Aphrodite on it once for this visit. */
export function AskDoor() {
  const [q, setQ] = useState<string | null>(null);
  useEffect(() => {
    const got = askQuestion(window.location.search);
    if (!got) return;
    setQ(got);
    if (navigator.webdriver) return;
    const key = `wlc-asked-${got.slice(0, 60)}`;
    try { if (window.sessionStorage.getItem(key)) return; window.sessionStorage.setItem(key, "1"); } catch {}
    // the sheet's listener is attached after this page's first effects
    const t = window.setTimeout(() => openAphrodite(got), 450);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="askd">
      <div className="askd-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/aphrodite-192.webp" alt="" width={72} height={72} />
        <p className="askd-q">{q ?? "She knows the buses, the beaches, tonight's pharmacy and what is open this winter."}</p>
      </div>
      <button type="button" className="btn btn-primary askd-go" onClick={() => openAphrodite(q ?? undefined)}>{q ? "See her answer" : "Ask Aphrodite"}</button>
      <section className="ask-card" aria-labelledby="h-askd">
        <p id="h-askd" className="ask-card-h">Or try one of these</p>
        <div className="chips">
          {EXAMPLES.map((x) => <button key={x} type="button" className="chip" onClick={() => openAphrodite(x)}>{x}</button>)}
        </div>
      </section>
      <p className="askd-note">Aphrodite is an AI guide. She answers from the We Love Cyprus guide and official sources, and says so when she does not know.</p>
    </div>
  );
}
