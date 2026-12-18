"use client";
import { track } from "@vercel/analytics";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import bank from "@data/quiz.json";
import { shareUrl } from "@/lib/share";
import {
  BADGES, CATS, MODES, RESORTS, RESORT_QS, ROUNDS, STORE_KEY, cyDay, dailySet, edition, emptyStore, liveStreak, mergeStores, packStore, playedToday, readStore, record, unpackStore,
  resortFor, resultFor, resultKey, roundSet, shareText, untilMidnight,
  type Badge, type ModeId, type QItem, type Store,
} from "@/lib/quiz";

const BANK = bank as QItem[];
const SITE = "https://www.welovecy.com";
const LEVELS: [0 | 1 | 2 | 3, string][] = [[0, "Mixed"], [1, "Easy"], [2, "Medium"], [3, "Hard"]];

function load(): Store { try { return readStore(localStorage.getItem(STORE_KEY)); } catch { return emptyStore(); } }
function save(s: Store) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* private mode: play still works */ } }
const ev = (name: string, data: Record<string, string | number>) => { try { track(name, data); } catch { /* never in the way of the game */ } };
const buzz = (ok: boolean) => { try { navigator.vibrate?.(ok ? 12 : [18, 40, 18]); } catch { /* not supported */ } };
const clock = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":");

/** Time left until the next daily ten, counted on the Cyprus clock. Fixed width, so nothing moves as it ticks. */
function Countdown() {
  const [s, setS] = useState<number | null>(null);
  useEffect(() => { const t = () => setS(untilMidnight()); t(); const id = setInterval(t, 1000); return () => clearInterval(id); }, []);
  return <span className="qz-count" aria-live="off">{s === null ? "--:--:--" : clock(s)}</span>;
}

function Squares({ answers }: { answers: boolean[] }) {
  const right = answers.filter(Boolean).length;
  return <div className="qz-squares" role="img" aria-label={`${right} right out of ${answers.length}`}>{answers.map((a, i) => <i key={i} className={a ? "ok" : "no"} />)}</div>;
}

/**
 * Progress lives in this browser only, and Facebook's own browser is a different one from Safari, Chrome or the
 * home-screen app. This carries the numbers across with a link: nothing personal in it, only scores, streak and badges.
 */
function TakeWithYou({ store }: { store: Store | null }) {
  const [inApp, setInApp] = useState(false);
  const [ios, setIos] = useState(false);
  const [said, setSaid] = useState("");
  useEffect(() => { const ua = navigator.userAgent; setInApp(/FBAN|FBAV|FB_IAB|Instagram/i.test(ua)); setIos(/iPhone|iPad|iPod/i.test(ua)); }, []);
  if (!store || !store.plays) return null;
  const url = `${SITE}/quiz?take=${packStore(store)}`;
  const copy = async () => {
    ev("Quiz take", { how: "copy" });
    try { await navigator.clipboard.writeText(url); setSaid(inApp ? "Copied. Open Safari or Chrome and paste it in the address bar." : "Copied. Open it on the other phone or browser."); } catch { setSaid("Copy didn't work here."); }
  };
  const open = () => {
    ev("Quiz take", { how: "open" });
    // ask the phone for its own browser; if nothing happens, the copy button still works
    window.location.href = ios ? `x-safari-${url}` : `intent://${url.replace(/^https:\/\//, "")}#Intent;scheme=https;end`;
    setTimeout(() => setSaid("If nothing opened, tap Copy my progress link and paste it into your browser."), 1500);
  };
  return (
    <div className="qz-take">
      <p><strong>{inApp ? "You're playing inside Facebook." : "Changing phone or browser?"}</strong> {inApp ? "Your streak is kept here, but not in Safari, Chrome or the home-screen app. Take it with you:" : "Your progress stays in this browser. Take it with you:"}</p>
      <div className="qz-take-b">
        {inApp ? <button type="button" className="btn btn-ghost" onClick={open}>Open in my browser</button> : null}
        <button type="button" className="btn btn-ghost" onClick={copy}>Copy my progress link</button>
      </div>
      <p className="qz-said" aria-live="polite">{said}</p>
    </div>
  );
}

/**
 * A reason to come back, on the daily result (18 Dec 2026: about 800 phones played No. 1 and a dozen returned the next day).
 * Says when the next ten arrive and what a second day does to the streak, with the one action that keeps the quiz within
 * reach on this phone: install where the browser offers it, the steps on iPhone Safari, the phone's own browser from
 * inside Facebook. One height in every state, so nothing moves once the browser is known.
 */
type Bip = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
function Tomorrow({ day, streak, store }: { day: number; streak: number; store: Store | null }) {
  const [ctx, setCtx] = useState<"" | "app" | "install" | "ios" | "inapp" | "none">("");
  const [steps, setSteps] = useState(false);
  const [said, setSaid] = useState("");
  useEffect(() => {
    const ua = navigator.userAgent, w = window as unknown as { __wlcBip?: Bip };
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    const c = standalone ? "app" : /FBAN|FBAV|FB_IAB|Instagram/i.test(ua) ? "inapp" : w.__wlcBip ? "install"
      : /iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/crios|fxios|edgios|opios/i.test(ua) ? "ios" : "none";
    setCtx(c); ev("Quiz return", { how: `shown-${c}` });
  }, []);
  const install = async () => {
    const w = window as unknown as { __wlcBip?: Bip }, b = w.__wlcBip; if (!b) return;
    ev("Quiz return", { how: "install" });
    try { await b.prompt(); const { outcome } = await b.userChoice; if (outcome === "accepted") { setCtx("app"); try { localStorage.setItem("wlc-install", "done"); } catch { /* private mode */ } } } catch { /* the browser said no */ }
  };
  const open = () => {
    ev("Quiz return", { how: "open" });
    const url = `${SITE}/quiz${store && store.plays ? `?take=${packStore(store)}` : ""}`;
    window.location.href = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? `x-safari-${url}` : `intent://${url.replace(/^https:\/\//, "")}#Intent;scheme=https;end`;
    setTimeout(() => setSaid("If nothing opened, use Copy my progress link below."), 1500);
  };
  const line = ctx === "app" ? "It will be on your home screen." : streak > 1 ? `Play it and that's ${streak + 1} days in a row.` : "Play it and your streak starts: two days in a row.";
  return (
    <div className="qz-tmrw">
      <div className="qz-tmrw-t">
        <b>No. {edition(day) + 1} is tomorrow</b>
        <span>{line} New ten in <Countdown /></span>
      </div>
      <div className="qz-tmrw-b">
        {ctx === "install" ? <button type="button" className="btn btn-primary" onClick={install}>Add to my home screen</button> : null}
        {ctx === "ios" ? <button type="button" className="btn btn-primary" aria-expanded={steps} onClick={() => { setSteps((v) => !v); ev("Quiz return", { how: "steps" }); }}>Keep it on my phone</button> : null}
        {ctx === "inapp" ? <button type="button" className="btn btn-primary" onClick={open}>Open in my browser to keep it</button> : null}
        {ctx === "app" ? <span className="qz-tmrw-ok">On your home screen</span> : null}
        {ctx === "none" ? <span className="qz-tmrw-ok">Same ten for everyone, every day</span> : null}
      </div>
      {ctx === "ios" && steps ? <p className="qz-tmrw-s">In Safari, tap <b>•••</b>, then <b>Share</b>, then <b>Add to Home Screen</b>. Your streak moves across with the progress link below.</p> : null}
      {said ? <p className="qz-said" aria-live="polite">{said}</p> : null}
    </div>
  );
}

// ---------------------------------------------------------------- the hub
export function QuizHub() {
  const [s, setS] = useState<Store | null>(null);
  const [day, setDay] = useState(0);
  const [n, setN] = useState<number>(10);
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0);
  const [took, setTook] = useState(false);
  useEffect(() => {
    let mine = load();
    const u = new URL(window.location.href), code = u.searchParams.get("take");
    if (code) {
      const other = unpackStore(code);
      if (other) { mine = mergeStores(mine, other); save(mine); setTook(true); ev("Quiz take", { how: "arrive" }); }
      u.searchParams.delete("take"); window.history.replaceState(null, "", u.pathname + (u.search || ""));
    }
    setS(mine); setDay(cyDay());
  }, []);
  const done = !!s && playedToday(s, day);
  const streak = s ? liveStreak(s, day) : 0;
  const acc = s && s.answered ? Math.round((s.right / s.answered) * 100) : null;
  const others = (["pub", "fiction", "where", "expert", "cypriot"] as ModeId[]).map((id) => MODES[id]);
  return (
    <div className="qz">
      {took ? <p className="qz-took" role="status">Your progress is here now: streak, scores and badges.</p> : null}
      <Link href="/quiz/daily" className={`qz-daily${done ? " is-done" : ""}`} onClick={() => ev("Quiz open", { mode: "daily", from: "hub" })}>
        <span className="qz-eyebrow">{day ? `Today · No. ${edition(day)}` : "Today"}{streak > 1 ? ` · ${streak} days in a row` : ""}</span>
        <strong className="qz-daily-t">The Daily Cyprus Challenge</strong>
        {done && s ? (
          <>
            <span className="qz-daily-score"><b>{s.daily.answers.filter(Boolean).length}</b>/{s.daily.answers.length} today</span>
            <Squares answers={s.daily.answers} />
            <span className="qz-daily-foot">Next ten in <Countdown /></span>
          </>
        ) : (
          <>
            <span className="qz-daily-line">Ten questions. The same for everyone. New at midnight.</span>
            <span className="qz-daily-cta">Play today&apos;s ten</span>
          </>
        )}
      </Link>

      <h2 className="qz-h">More quizzes</h2>
      <div className="qz-modes">
        {others.map((m) => (
          <Link key={m.id} href={`/quiz/${m.id}`} className="qz-mode" style={{ ["--tint" as string]: m.tint }} onClick={() => ev("Quiz open", { mode: m.id, from: "hub" })}>
            <span className="qz-mode-n">{m.n}</span>
            <span className="qz-mode-t"><strong>{m.short}</strong><span>{m.line}</span></span>
            {s && s.best[m.id] !== undefined ? <span className="qz-mode-b">Best {s.best[m.id]}/{m.n}</span> : null}
          </Link>
        ))}
        <Link href="/quiz/resort" className="qz-mode" style={{ ["--tint" as string]: "#B26A00" }} onClick={() => ev("Quiz open", { mode: "resort", from: "hub" })}>
          <span className="qz-mode-n">?</span>
          <span className="qz-mode-t"><strong>Which Cyprus resort are you?</strong><span>Six questions. No wrong answers.</span></span>
        </Link>
      </div>

      <h2 className="qz-h">Quick round</h2>
      <div className="qz-quick">
        <span className="qz-pick-l">Questions</span>
        <div className="qz-pick" role="group" aria-label="How many questions">
          {ROUNDS.map((x) => <button key={x} type="button" className={n === x ? "on" : ""} aria-pressed={n === x} aria-label={`${x} questions`} onClick={() => setN(x)}>{x}</button>)}
        </div>
        <span className="qz-pick-l">Level</span>
        <div className="qz-pick" role="group" aria-label="How hard">
          {LEVELS.map(([l, name]) => <button key={l} type="button" className={level === l ? "on" : ""} aria-pressed={level === l} onClick={() => setLevel(l)}>{name}</button>)}
        </div>
        <Link className="btn btn-primary qz-go" href={`/quiz/trivia?n=${n}${level ? `&l=${level}` : ""}`}>Start a quick round</Link>
      </div>

      <h2 className="qz-h">Your Cyprus</h2>
      <div className="qz-stats">
        <div><b>{s?.plays ?? 0}</b><span>quizzes</span></div>
        <div><b>{s?.answered ?? 0}</b><span>questions</span></div>
        <div><b>{acc === null ? "–" : `${acc}%`}</b><span>right</span></div>
        <div><b>{s?.daily.longest ?? 0}</b><span>best streak</span></div>
      </div>
      <ul className="qz-badges">
        {BADGES.map((b) => { const got = !!s?.badges.includes(b.id); return (
          <li key={b.id} className={got ? "got" : ""}><span className="qz-badge-i" aria-hidden="true">{got ? "★" : "☆"}</span><span><strong>{b.name}</strong><span>{got ? "Earned" : b.how}</span></span></li>
        ); })}
      </ul>
      <TakeWithYou store={s} />
      <p className="qz-note">Your progress stays on this phone. No account, nothing to sign up for. Every factual question is checked against a source, shown with its answer.</p>
      <Link className="ios-row qz-suggest" href="/quiz/suggest"><span className="ios-row-t"><strong>Suggest a question</strong><span>Know something about Cyprus we should ask?</span></span><span className="ios-chev" aria-hidden="true">›</span></Link>
    </div>
  );
}

// ---------------------------------------------------------------- playing
interface Setup { qs: QItem[]; seed: number; n: number; level: 0 | 1 | 2 | 3; beat: number | null; day: number; fromLink: boolean }

export function QuizPlay({ mode }: { mode: ModeId }) {
  const m = MODES[mode];
  const [setup, setSetup] = useState<Setup | null>(null);
  const [locked, setLocked] = useState<boolean[] | null>(null); // today's daily, already played
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [earned, setEarned] = useState<Badge[]>([]);
  const [store, setStore] = useState<Store | null>(null);
  const [said, setSaid] = useState("");
  const started = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  const begin = useCallback((fresh: boolean) => {
    const s = load(), day = cyDay(), u = new URLSearchParams(window.location.search);
    setStore(s); setI(0); setPick(null); setAnswers([]); setEarned([]); setSaid(""); started.current = false;
    const beat = !fresh && /^\d{1,2}$/.test(u.get("beat") ?? "") ? +u.get("beat")! : null;
    if (mode === "daily") {
      if (playedToday(s, day)) { setLocked(s.daily.answers); setSetup({ qs: dailySet(BANK, day), seed: day, n: 10, level: 0, beat, day, fromLink: false }); return; }
      setLocked(null); setSetup({ qs: dailySet(BANK, day), seed: day, n: 10, level: 0, beat, day, fromLink: false }); return;
    }
    const c = !fresh && /^\d{1,10}$/.test(u.get("c") ?? "") ? +u.get("c")! : 0;
    const n = mode === "trivia" && [5, 10, 20].includes(+(u.get("n") ?? 0)) ? +u.get("n")! : m.n;
    const level = (mode === "trivia" && [1, 2, 3].includes(+(u.get("l") ?? 0)) ? +u.get("l")! : 0) as 0 | 1 | 2 | 3;
    const seed = c || 1 + Math.floor(Math.random() * 999_999_998);
    setSetup({ qs: roundSet(BANK, { mode, n, level, seed, avoid: c ? undefined : s.seen }), seed, n, level, beat, day, fromLink: !!c });
    if (c) ev("Quiz beat", { mode });
  }, [mode, m.n]);
  useEffect(() => { begin(false); }, [begin]);

  const done = !!setup && (locked !== null || answers.length === setup.qs.length);
  const finalAnswers = locked ?? answers;

  if (!setup) return <div className="qz-play qz-wait" aria-hidden="true" />;

  if (done) return <Result mode={mode} setup={setup} answers={finalAnswers} earned={earned} store={store} again={mode === "daily" ? null : () => begin(true)} said={said} setSaid={setSaid} />;

  const q = setup.qs[i], answered = pick !== null, right = answered && pick === q.a, last = i + 1 === setup.qs.length;
  const choose = (n: number) => {
    if (answered) return;
    if (!started.current) { started.current = true; ev("Quiz start", { mode, n: setup.n }); }
    setPick(n); buzz(n === q.a);
    if (n !== q.a && q.k !== "fun") ev("Quiz miss", { id: q.id, mode });
  };
  const next = () => {
    const all = [...answers, pick === q.a];
    setAnswers(all); setPick(null);
    if (last) {
      const score = all.filter(Boolean).length;
      const r = record(load(), { mode, qs: setup.qs, answers: all, day: mode === "daily" ? setup.day : undefined });
      save(r.store); setStore(r.store); setEarned(r.earned);
      ev("Quiz done", { mode, score, n: all.length, key: resultKey(mode, all.length) });
      for (const b of r.earned) ev("Quiz badge", { id: b.id });
    } else setI(i + 1);
    top.current?.scrollIntoView({ block: "start", behavior: "auto" });
  };
  return (
    <div className="qz-play" ref={top}>
      <div className="qz-bar">
        <span className="qz-bar-n">{i + 1} of {setup.qs.length}</span>
        <span className="qz-bar-track" aria-hidden="true"><i style={{ width: `${((i + (answered ? 1 : 0)) / setup.qs.length) * 100}%` }} /></span>
        {setup.beat !== null ? <span className="qz-bar-beat">To beat: {setup.beat}</span> : null}
      </div>
      <div className="qz-card" key={q.id}>
        <p className="qz-cat">{q.k === "fun" ? "Just for fun" : q.k === "tf" ? "True or false?" : CATS[q.cat] ?? "Cyprus"}</p>
        {q.img ? <div className="qz-img"><img src={q.img} alt="A place in Cyprus" decoding="async" /></div> : null}
        <h2 className="qz-q">{q.q}</h2>
        <div className={`qz-opts${q.k === "tf" ? " two" : ""}`} role="group" aria-label="Answers">
          {q.o.map((o, n) => (
            <button key={n} type="button" disabled={answered} onClick={() => choose(n)}
              className={`qz-opt${answered && n === q.a ? " right" : ""}${answered && n === pick && n !== q.a ? " wrong" : ""}`}>
              <span>{o}</span>
              {answered && n === q.a ? <em>{q.k === "fun" ? "Best answer" : "Right"}</em> : answered && n === pick ? <em>Your answer</em> : null}
            </button>
          ))}
        </div>
        {answered ? (
          <div className={`qz-why ${right ? "ok" : "no"}`} aria-live="polite">
            <p><strong>{right ? "Spot on." : q.k === "fun" ? "Close enough." : "Not quite."}</strong> {q.why}</p>
            {q.k !== "fun" ? <p className="qz-src"><Link href={q.href} onClick={() => ev("Quiz link", { id: q.id })}>{q.link}</Link>{q.src ? <> · <a href={q.src.u} target="_blank" rel="noopener noreferrer nofollow">Source</a></> : null}</p> : null}
            <button type="button" className="btn btn-primary qz-next" onClick={next} autoFocus>{last ? "See your result" : "Next"}</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Result({ mode, setup, answers, earned, store, again, said, setSaid }: { mode: ModeId; setup: Setup; answers: boolean[]; earned: Badge[]; store: Store | null; again: (() => void) | null; said: string; setSaid: (s: string) => void }) {
  const m = MODES[mode], n = answers.length, score = answers.filter(Boolean).length, key = resultKey(mode, n);
  const res = useMemo(() => resultFor(mode, score, n, setup.seed), [mode, score, n, setup.seed]);
  const path = `/quiz/r/${key}/${score}`;
  const link = useMemo(() => {
    const u = new URL(SITE + path);
    if (mode !== "daily") { u.searchParams.set("c", String(setup.seed)); if (setup.level) u.searchParams.set("l", String(setup.level)); }
    return shareUrl(u.toString(), "quiz");
  }, [path, mode, setup.seed, setup.level]);
  const text = shareText(mode, answers, mode === "daily" ? setup.day : undefined);
  const card = `/api/og?p=${encodeURIComponent(path)}&v=2`;
  const streak = store && mode === "daily" ? liveStreak(store, setup.day) : 0;
  const best = store?.best[key];
  const beat = setup.beat === null ? null : score > setup.beat ? "You beat it." : score === setup.beat ? "Dead level. Rematch?" : "Not this time. They'll be unbearable.";

  const share = async () => {
    ev("Quiz share", { mode, how: "share" in navigator ? "share" : "copy", score });
    if (navigator.share) { try { await navigator.share({ text, url: link }); return; } catch { /* closed the sheet */ } }
    try { await navigator.clipboard.writeText(`${text}\n${link}`); setSaid("Copied. Paste it anywhere."); } catch { setSaid("Copy didn't work here. Press and hold the result to copy it."); }
  };
  const copy = async () => {
    ev("Quiz share", { mode, how: "copy", score });
    try { await navigator.clipboard.writeText(`${text}\n${link}`); setSaid("Copied. Paste it into your comment."); } catch { setSaid("Copy didn't work here. Press and hold the result to copy it."); }
  };
  const image = async () => {
    ev("Quiz share", { mode, how: "image", score });
    try {
      const blob = await (await fetch(card)).blob();
      const file = new File([blob], `cyprus-quiz-${score}-of-${n}.png`, { type: blob.type || "image/png" });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `${text}\n${link}` }); return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setSaid("Saved to your downloads.");
    } catch { setSaid("The picture didn't load. Try Copy result instead."); }
  };
  // up to three places to go next: the questions missed first, each place once
  const missed = setup.qs.slice(0, n).filter((q, k) => !answers[k] && q.k !== "fun");
  const next = [...missed, ...setup.qs.slice(0, n).filter((q, k) => answers[k] && q.k !== "fun")].filter((q, k, all) => all.findIndex((x) => x.href === q.href) === k && !["/guides", "/practical", "/know-before-you-go", "/cyprus-history"].includes(q.href)).slice(0, 3);
  const C = 2 * Math.PI * 52;
  return (
    <div className="qz-play qz-done">
      <div className="qz-result" style={{ ["--tint" as string]: m.tint }}>
        <p className="qz-eyebrow">{mode === "daily" ? `${m.name} · No. ${edition(setup.day)}` : m.name}</p>
        <div className="qz-ring" role="img" aria-label={`${score} out of ${n}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" className="t" /><circle cx="60" cy="60" r="52" className="v" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - (n ? score / n : 0)) }} /></svg>
          <span><b>{score}</b>/{n}</span>
        </div>
        <h2 className="qz-title">{res.title}</h2>
        <p className="qz-line">{res.line}</p>
        <Squares answers={answers} />
        {beat ? <p className="qz-beat">{beat}</p> : null}
        {streak > 1 ? <p className="qz-streak">{streak} days in a row</p> : null}
        {mode !== "daily" && best !== undefined && !m.fun ? <p className="qz-best">Your best: {best}/{n}</p> : null}
        {earned.length ? <ul className="qz-earned">{earned.map((b) => <li key={b.id}><span aria-hidden="true">★</span> New badge: <strong>{b.name}</strong></li>)}</ul> : null}
        <div className="qz-share">
          <button type="button" className="btn btn-primary" onClick={share}>Share your result</button>
          <button type="button" className="btn btn-ghost" onClick={copy}>Copy result</button>
          <button type="button" className="btn btn-ghost" onClick={image}>Save as picture</button>
          <a className="btn btn-ghost" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`} target="_blank" rel="noopener noreferrer" onClick={() => ev("Quiz share", { mode, how: "facebook", score })}>Post to Facebook</a>
        </div>
        <p className="qz-said" aria-live="polite">{said}</p>
      </div>
      {mode === "daily" ? <Tomorrow day={setup.day} streak={streak} store={store} /> : null}
      {next.length ? (
        <div className="qz-nextup">
          <h3 className="qz-h">{missed.length ? "The ones that got away" : "From today's questions"}</h3>
          <div className="ios-group">
            {next.map((q) => (
              <Link key={q.id} className="ios-row" href={q.href} onClick={() => ev("Quiz link", { id: q.id, from: "result" })}>
                <span className="ios-row-t"><strong>{q.link}</strong><span>{q.k === "pic" ? q.why : `${q.o[q.a]}. ${q.why}`}</span></span><span className="ios-chev" aria-hidden="true">›</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      {mode === "daily" ? (
        <Link className="dcard qz-more" href="/quiz/fiction" onClick={() => ev("Quiz link", { id: "fiction", from: "nudge" })}><b>One more? Fact or Fiction</b><span>True or false, and quicker than the daily ten</span><i aria-hidden="true">›</i></Link>
      ) : null}
      {mode === "daily" ? <TakeWithYou store={store} /> : null}
      <div className="qz-after">
        {again ? <button type="button" className="btn btn-ghost" onClick={again}>Play again, new questions</button> : <Link className="btn btn-ghost" href="/quiz/trivia?n=10">Keep going: a quick round</Link>}
        <Link className="btn btn-ghost" href="/quiz">All quizzes</Link>
      </div>
      <details className="qz-review">
        <summary>See the answers</summary>
        <ol>
          {setup.qs.slice(0, n).map((q, k) => (
            <li key={q.id} className={answers[k] ? "ok" : "no"}>
              <span className="qz-mark" aria-label={answers[k] ? "Right" : "Wrong"}>{answers[k] ? "✓" : "✗"}</span>
              <div><strong>{q.k === "pic" ? q.link : q.q}</strong><p>{q.k === "pic" ? q.why : `${q.o[q.a]}. ${q.why}`}</p>{q.k !== "fun" ? <Link href={q.href} onClick={() => ev("Quiz link", { id: q.id })}>{q.link}</Link> : null}</div>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

// ---------------------------------------------------------------- challenge link: "beat my score"
export function ChallengeStart({ mode, n, score }: { mode: ModeId; n: number; score: number }) {
  const [href, setHref] = useState(`/quiz/${mode}?beat=${score}${mode === "trivia" ? `&n=${n}` : ""}`);
  useEffect(() => {
    const u = new URLSearchParams(window.location.search), q = new URLSearchParams({ beat: String(score) });
    if (mode === "trivia") q.set("n", String(n));
    if (mode !== "daily" && /^\d{1,10}$/.test(u.get("c") ?? "")) q.set("c", u.get("c")!);
    if (/^[123]$/.test(u.get("l") ?? "")) q.set("l", u.get("l")!);
    setHref(`/quiz/${mode}?${q}`);
  }, [mode, n, score]);
  return <Link className="btn btn-primary" href={href}>{mode === "daily" ? "Play today's ten" : "Play the same questions"}</Link>;
}

// ---------------------------------------------------------------- which resort are you?
export function ResortQuiz() {
  const [picks, setPicks] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const i = picks.length, done = i === RESORT_QS.length;
  if (done) {
    const id = resortFor(picks), r = RESORTS[id];
    const link = shareUrl(`${SITE}/quiz/resort`, "quiz");
    const text = `My Cyprus is ${r.name}. Which Cyprus resort are you?`;
    const share = async () => {
      ev("Quiz share", { mode: "resort", how: "share" in navigator ? "share" : "copy", score: 0 });
      if (navigator.share) { try { await navigator.share({ text, url: link }); return; } catch { /* closed */ } }
      try { await navigator.clipboard.writeText(`${text}\n${link}`); setSaid("Copied. Paste it anywhere."); } catch { setSaid("Copy didn't work here."); }
    };
    return (
      <div className="qz-play qz-done">
        <div className="qz-result" style={{ ["--tint" as string]: "#B26A00" }}>
          <p className="qz-eyebrow">Your Cyprus is</p>
          <h2 className="qz-title qz-title-big">{r.name}</h2>
          <p className="qz-line">{r.line}</p>
          <div className="qz-share">
            <Link className="btn btn-primary" href={r.href} onClick={() => ev("Quiz link", { id: `resort-${id}` })}>See the {r.name} guide</Link>
            <button type="button" className="btn btn-ghost" onClick={share}>Share your result</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setPicks([]); setSaid(""); }}>Try again</button>
          </div>
          <p className="qz-said" aria-live="polite">{said}</p>
          <p className="qz-fineprint">A bit of fun, not a booking recommendation.</p>
        </div>
        <div className="qz-after"><Link className="btn btn-ghost" href="/quiz">All quizzes</Link></div>
      </div>
    );
  }
  const q = RESORT_QS[i];
  const choose = (v: string) => { if (!i) ev("Quiz start", { mode: "resort", n: RESORT_QS.length }); const all = [...picks, v]; setPicks(all); if (all.length === RESORT_QS.length) ev("Quiz done", { mode: "resort", score: 0, n: all.length, key: resortFor(all) }); };
  return (
    <div className="qz-play">
      <div className="qz-bar"><span className="qz-bar-n">{i + 1} of {RESORT_QS.length}</span><span className="qz-bar-track" aria-hidden="true"><i style={{ width: `${(i / RESORT_QS.length) * 100}%` }} /></span></div>
      <div className="qz-card" key={i}>
        <p className="qz-cat">No wrong answers</p>
        <h2 className="qz-q">{q.q}</h2>
        <div className="qz-opts" role="group" aria-label="Answers">{q.o.map(([label, v]) => <button key={label} type="button" className="qz-opt" onClick={() => choose(v)}><span>{label}</span></button>)}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- suggest a question
export function SuggestForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), body = Object.fromEntries(f.entries());
    setState("sending"); setErr("");
    try {
      const r = await fetch("/api/quiz/suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error ?? "That didn't go through. Please try again."); setState("error"); return; }
      ev("Quiz suggest", { kind: String(body.kind ?? "fact") }); setState("sent");
    } catch { setErr("That didn't go through. Please try again."); setState("error"); }
  };
  if (state === "sent") return <div className="qz-sent"><h2>Thank you.</h2><p>We read every one. If we use yours, we check the fact first, and we only add your name if you ticked the box.</p><Link className="btn btn-primary" href="/quiz">Back to the quizzes</Link></div>;
  return (
    <form className="qz-form" onSubmit={send}>
      <label>What kind of question?<select name="kind" defaultValue="fact"><option value="fact">A fact about Cyprus</option><option value="fun">A funny one about island life</option><option value="old">Old Cyprus, how it used to be</option></select></label>
      <label>Your question<textarea name="q" required minLength={10} maxLength={300} rows={3} placeholder="Which village is known for…" /></label>
      <label>The right answer<input name="a" required maxLength={160} /></label>
      <label>How do you know? <span>A link, a book, or “I grew up there”</span><input name="src" maxLength={300} /></label>
      <label>Your first name <span>Optional</span><input name="name" maxLength={40} autoComplete="given-name" /></label>
      <label className="qz-check"><input type="checkbox" name="credit" value="yes" /> <span>You can credit me by first name if you use it</span></label>
      <input name="fax" tabIndex={-1} autoComplete="off" className="qz-hp" aria-hidden="true" />
      {err ? <p className="qz-err" role="alert">{err}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send it in"}</button>
      <p className="qz-fineprint">Nothing is published until we have checked it. We keep your question, your answer and, if you give it, your first name. <Link href="/privacy#quiz">How we handle it</Link>.</p>
    </form>
  );
}
