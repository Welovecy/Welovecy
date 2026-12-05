"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { Orb, openAphrodite } from "./Ask";

/** Real questions she answers well, shown one at a time in the empty box. */
const EXAMPLES = [
  "Which pharmacy is open tonight in Paphos?",
  "Next bus from Larnaca airport to Ayia Napa?",
  "A quiet beach near Protaras?",
  "Where can I eat near Fig Tree Bay?",
  "What's on this weekend?",
];

/** One tap asks the full question. An entry that starts with "/" opens that page instead (the live flight board answers better than a sentence can). */
const CHIPS: [string, string][] = [
  ["Pharmacies open tonight", "Which pharmacies are open tonight?"],
  ["Fuel this week", "What are fuel prices this week?"],
  ["What's on this weekend", "What's on this weekend?"],
  ["Rainy day ideas", "What can we do on a rainy day?"],
  ["Is my flight on time?", "/flights"],
];

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };

/** Aphrodite at the top of the homepage: who she is, a question box and five one-tap questions. */
export function HomeAsk() {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => { setPrev(n); return (n + 1) % EXAMPLES.length; }), 3500);
    return () => clearInterval(id);
  }, []);
  // the outgoing example leaves as the next one arrives (transitions.dev "text states swap")
  useEffect(() => { if (prev === null) return; const id = setTimeout(() => setPrev(null), 200); return () => clearTimeout(id); }, [prev]);

  const ask = (text: string, how: string) => {
    const s = text.trim();
    t("Home ask", { how });
    openAphrodite(s || undefined);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(q, q.trim() ? "typed" : "empty"); setQ(""); };

  return (
    <div className="hask">
      <p className="hask-hi"><Orb size={44} /><span>I&apos;m Aphrodite, your local guide. Ask me about beaches, buses, food or tonight&apos;s pharmacies.</span></p>
      <h1 className="vhero-title">Ask Cyprus anything.</h1>
      <form className="hask-box" onSubmit={submit} role="search" aria-label="Ask Aphrodite">
        <span className="hask-field">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder=""
            aria-label="Your question"
            enterKeyHint="send"
            autoComplete="off"
          />
          {!q ? (
            <span className="hask-ph" aria-hidden="true">
              {prev !== null ? <span key={`p${prev}`} className="hask-ph-t is-exit">{EXAMPLES[prev]}</span> : null}
              <span key={`c${i}`} className={`hask-ph-t${prev !== null ? " is-enter" : ""}`}>{EXAMPLES[i]}</span>
            </span>
          ) : null}
        </span>
        <button type="submit" aria-label="Ask">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </button>
      </form>
      <div className="hask-chips">
        {CHIPS.map(([label, full]) => full.startsWith("/")
          ? <Link key={label} href={full} onClick={() => t("Home ask", { how: label })}>{label}</Link>
          : <button key={label} type="button" onClick={() => ask(full, label)}>{label}</button>)}
      </div>
    </div>
  );
}
