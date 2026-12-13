"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { useRouter } from "next/navigation";
import { Orb, openAphrodite } from "./Ask";
import { intentOf } from "@/lib/answers";
import { hotelDoor, type DoorEntry } from "@/lib/hotelDoor";
import { baseVerb, useBase } from "@/lib/store";

/** Real questions she answers well, shown one at a time in the empty box. */
const EXAMPLES = [
  "Which pharmacy is open tonight in Paphos?",
  "Type your hotel, like Adams Beach",
  "Next bus from Larnaca airport to Ayia Napa?",
  "A quiet beach near Protaras?",
  "Where can I eat near me?",
  "What's on this weekend?",
];

/** One tap asks the full question. An entry that starts with "/" opens that page instead (the live bus and flight boards, and the answer cards in search, answer better than a sentence can); `true` marks it live. */
const CHIPS: [string, string, boolean?][] = [
  ["Next bus near me", "/buses", true],
  ["Flight on time?", "/flights", true],
  // these three open the answer card in search: straight from our data, the same every time, no AI call
  ["Pharmacies tonight", "/search?q=Pharmacy%20tonight"],
  ["On this weekend", "/search?q=On%20this%20weekend"],
  ["Fuel this week", "/search?q=Fuel%20this%20week"],
  // the day planner: a day already planned from where they are staying, by car or by bus, no AI call
  ["Plan my day", "/today"],
];

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };

/** Aphrodite at the top of the homepage: who she is, a question box and six one-tap buttons: the two live boards first (a green dot marks them), then four questions. */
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

  const router = useRouter();
  const base = useBase();
  const ask = (text: string, how: string) => {
    const s = text.trim();
    // an everyday question we can answer ourselves (a bus, tonight's pharmacies, fuel, a flight) goes to its answer card
    const it = how === "typed" ? intentOf(s) : null;
    if (it && it.k !== "ask") { t("Home ask", { how: `card:${it.k}` }); router.push(`/search?q=${encodeURIComponent(s.slice(0, 80))}`); return; }
    // a hotel's name opens that hotel's "what's around" page: it is what we tell people in the group to do
    if (how === "typed" && !it && s.length >= 4) {
      fetch("/search-index.json").then((r) => (r.ok ? r.json() : [])).then((list: DoorEntry[]) => {
        const to = hotelDoor(s, list);
        if (to === "search") { t("Home ask", { how: "search" }); router.push(`/search?q=${encodeURIComponent(s.slice(0, 80))}`); }
        else if (to) { t("Home ask", { how: "hotel" }); router.push(to); }
        else { t("Home ask", { how }); openAphrodite(s); }
      }).catch(() => { t("Home ask", { how }); openAphrodite(s); });
      return;
    }
    t("Home ask", { how });
    openAphrodite(s || undefined);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(q, q.trim() ? "typed" : "empty"); setQ(""); };

  return (
    <div className="hask">
      <p className="hask-hi"><Orb size={44} />{base ? <span>{baseVerb(base)} <b>{base.n}</b>. <Link className="hask-base" href={base.around} onClick={() => t("Home ask", { how: "base" })}>See what&apos;s around ›</Link></span> : <span>I&apos;m Aphrodite, your local guide. Ask me about beaches, buses, food or tonight&apos;s pharmacies.</span>}</p>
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
        {CHIPS.map(([label, full, live]) => full.startsWith("/")
          ? <Link key={label} href={full} onClick={() => t("Home ask", { how: label })}>{live ? <i className="hask-live" aria-hidden /> : null}{label}</Link>
          : <button key={label} type="button" onClick={() => ask(full, label)}>{label}</button>)}
      </div>
    </div>
  );
}
