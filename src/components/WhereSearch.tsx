"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { KindIcon } from "./KindIcon";
import type { AroundKind } from "@/lib/types";
import { norm } from "@/lib/text";
import { intentOf } from "@/lib/answers";
import { AnswerCard } from "./AnswerCard";

/** One entry of /search-index.json. t: a = area, p = place or beach, h = hotel or apartment, v = restaurant, café, bar or club,
 * e = everyday place (supermarket, pharmacy, clinic, petrol, car hire), s = bus stop (from /stops-index.json),
 * g = a guide, an event, an Island Update or a topic page (buses, pharmacies on duty, petrol…). */
export interface IndexEntry { t: "a" | "p" | "h" | "v" | "e" | "s" | "g"; n: string; s: string; h: string; q: string; d?: string; m?: 1 }

let indexPromise: Promise<IndexEntry[]> | null = null;
function loadIndex(): Promise<IndexEntry[]> {
  if (!indexPromise) {
    indexPromise = fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: IndexEntry[]) => { for (const e of list) e.q ||= norm(`${e.n} ${e.s}`); return list; })
      .catch((e) => { indexPromise = null; throw e; });
  }
  return indexPromise;
}
/** Bus stops come in a second, smaller file once the main index is in, so the first results never wait for them. */
/** [name, Greek name, where it is, search keys] for every town, village and resort we can place. */
type PlaceName = [string, string, string, string[]];
let placesPromise: Promise<Map<string, PlaceName[]>> | null = null;
function loadPlaceNames() {
  return (placesPromise ??= fetch("/place-names.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((list: PlaceName[]) => { const m = new Map<string, PlaceName[]>(); for (const p of list) for (const k of p[3]) m.set(k, [...(m.get(k) ?? []).filter((x) => x !== p), p]); return m; })
    .catch((e) => { placesPromise = null; throw e; }));
}
let stopsPromise: Promise<IndexEntry[]> | null = null;
function loadStopEntries(): Promise<IndexEntry[]> {
  return (stopsPromise ??= fetch("/stops-index.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((list: [string, number, number, string, string][]) => list.map(([i, , , n, to]) => ({ t: "s" as const, n, s: to ? `Bus stop · ${to}` : "Bus stop", h: `/buses/stop/${i}`, q: norm(`${n} bus stop ${to}`) })))
    .catch((e) => { stopsPromise = null; throw e; }));
}

interface Props {
  /** "all": areas, places and hotels. "stay": hotels and apartments only. */
  scope?: "all" | "stay";
  dest?: string;
  placeholder?: string;
  label?: string;
  hint?: string;
  autoFocus?: boolean;
  /** shown instead of the hint while nothing is typed */
  idle?: ReactNode;
  /** a search already typed, from the link (?q=) */
  initial?: string;
  /** when nothing is found, offer to ask Aphrodite the same thing */
  onAsk?: (q: string) => void;
  /** "Ask anywhere": answer everyday questions (bus, pharmacy tonight, fuel, a flight, this weekend) above the results */
  answers?: boolean;
}

const GROUPS: [IndexEntry["t"], string, number][] = [["g", "Guides, what's on and help", 4], ["a", "Areas", 3], ["p", "Places and beaches", 5], ["e", "Shops, pharmacies and everyday", 5], ["v", "Eat, drink and nightlife", 6], ["h", "Hotels and apartments", 8], ["s", "Bus stops", 4]];
const ICON: Record<IndexEntry["t"], AroundKind> = { a: "info", p: "sight", h: "stay", v: "eat", e: "market", s: "bus", g: "info" };

export function SearchIcon({ t }: { t: IndexEntry["t"] }) {
  if (t !== "a") return <KindIcon k={ICON[t]} size={40} />;
  return (
    <span className="kicon" aria-hidden="true" style={{ ["--kc" as string]: "var(--accent)", width: 40, height: 40 }}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" /></svg>
    </span>
  );
}

/** The last few results people opened from search, kept on this device. */
export const RECENT = "wlc-recent";
export type Recent = Pick<IndexEntry, "t" | "n" | "s" | "h">;
function remember(r: IndexEntry) {
  try {
    const list: Recent[] = JSON.parse(localStorage.getItem(RECENT) || "[]");
    const next = [{ t: r.t, n: r.n, s: r.s, h: r.h }, ...list.filter((x) => x.h !== r.h)].slice(0, 6);
    localStorage.setItem(RECENT, JSON.stringify(next));
  } catch {}
}

export function WhereSearch({ scope = "all", dest, placeholder = "Where are you staying or going?", label, hint, autoFocus, idle, initial, onAsk, answers }: Props) {
  const id = useId();
  const [q, setQ] = useState(initial ?? "");
  const [index, setIndex] = useState<IndexEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [places, setPlaces] = useState<Map<string, PlaceName[]> | null>(null);
  const started = useRef(false);

  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    loadIndex().then((main) => {
      setIndex(main);
      if (scope === "all") loadStopEntries().then((st) => setIndex([...main, ...st])).catch(() => {});
    }).catch(() => { started.current = false; setFailed(true); });
    if (answers) loadPlaceNames().then(setPlaces).catch(() => {});
  }, [scope, answers]);
  useEffect(() => { if (autoFocus || initial) start(); }, [autoFocus, initial, start]);
  // a search that arrives in the link shows its answer straight away, so the keyboard stays down
  useEffect(() => { if (initial) { setQ(initial); (document.activeElement as HTMLElement | null)?.blur?.(); } }, [initial]);

  const nq = norm(q);
  const results = useMemo(() => {
    if (!index || nq.length < 2) return null;
    const words = nq.split(" ");
    const hits = index.filter((e) =>
      (scope === "all" || e.t === "h") && (!dest || e.d === dest) && words.every((w) => e.q.includes(w)));
    // names that start with the query first, then mapped hotels, then A to Z
    const score = (e: IndexEntry) => (e.q.startsWith(nq) ? 0 : 1) + (e.t === "h" && !e.m ? 0.5 : 0);
    hits.sort((a, b) => score(a) - score(b) || a.n.localeCompare(b.n));
    return hits;
  }, [index, nq, scope, dest]);

  const intent = useMemo(() => (answers ? intentOf(q) : null), [answers, q]);
  // a town, village or resort typed in full, in any spelling: one line saying where it is
  const placed = useMemo(() => (places && nq.length > 2 ? places.get(nq.replace(/\b(village|town)\b/g, "").trim()) ?? null : null), [places, nq]);
  /** the place or area a few words most likely mean ("bus to fig tree bay") */
  const lookup = useCallback((name: string) => {
    const n = norm(name);
    if (!index || n.length < 3) return null;
    const hit = index.filter((e) => (e.t === "p" || e.t === "a") && e.q.includes(n)).sort((a, b) => (a.q.startsWith(n) ? 0 : 1) - (b.q.startsWith(n) ? 0 : 1) || a.n.length - b.n.length)[0];
    return hit ? { n: hit.n, h: hit.h } : null;
  }, [index]);
  const fieldLabel = label || placeholder;
  return (
    <div className="picker">
      <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); if (intent?.k === "ask" && onAsk) onAsk(q.trim()); else (document.activeElement as HTMLElement | null)?.blur?.(); }}>
        <label className="sr" htmlFor={id}>{fieldLabel}</label>
        <input
          id={id} type="search" autoComplete="off" placeholder={placeholder} value={q} autoFocus={autoFocus}
          onFocus={start} onChange={(e) => { start(); setQ(e.target.value); }}
        />
      </form>
      {intent ? <AnswerCard intent={intent} q={q.trim()} lookup={lookup} /> : null}
      {placed && !intent ? (
        <p className="ws-place">
          {placed.slice(0, 2).map(([n, el, line], k) => <span key={k}><b>{n}</b>{el ? <span lang="el"> · {el}</span> : null}<span className="ws-place-l">{line}</span></span>)}
        </p>
      ) : null}
      <div aria-live="polite">
        {failed ? <p className="hint">Search isn&apos;t available right now. Check your connection and try again.</p>
          : !results && idle ? idle
          : !results ? <p className="hint">{hint || (scope === "stay" ? "Start typing, for example Nissi Beach or Sunrise." : "Type a hotel, a town or a place. For example Protaras, Nissi Beach or Paphos.")}</p>
          : !results.length ? (
            intent ? null : onAsk ? (
              <div className="hint">
                <p style={{ margin: "0 0 10px" }}>Nothing on the site by that name.</p>
                <button type="button" className="btn btn-primary" onClick={() => onAsk(q.trim())}>Ask Aphrodite: &ldquo;{q.trim().slice(0, 60)}&rdquo;</button>
              </div>
            ) : <p className="hint">Nothing found. Try a shorter part of the name.</p>
          )
          : GROUPS.map(([t, title, max]) => {
              const g = results.filter((r) => r.t === t);
              if (!g.length) return null;
              return (
                <div key={t}>
                  {scope === "all" ? <p className="tag group-tag">{title}</p> : null}
                  <ul className="rows">
                    {g.slice(0, scope === "stay" ? 8 : max).map((r) => (
                      <li key={r.h}>
                        <Link prefetch={false} className="row" href={r.h} onClick={() => remember(r)}>
                          <SearchIcon t={r.t} />
                          <span className="rowtxt"><strong>{r.n}</strong><span>{r.s}</span></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
      </div>
    </div>
  );
}
