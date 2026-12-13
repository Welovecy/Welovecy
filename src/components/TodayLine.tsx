"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useBase } from "@/lib/store";
import { symbolInfo, type Now } from "@/lib/weather";

const NAMES: Record<string, string> = { ayianapa: "Ayia Napa", protaras: "Protaras", larnaca: "Larnaca", limassol: "Limassol", paphos: "Paphos", nicosia: "Nicosia", troodos: "Troodos", polis: "Polis" };

/**
 * One line about today, on pages where the day decides what you do: the weather now where you are staying
 * (or in Limassol when no hotel is set), and whether it is a day for outdoors. The line keeps its height while
 * the reading arrives, so nothing below it moves; it stays empty if the forecast cannot be read.
 */
export function TodayLine() {
  const base = useBase();
  const id = base?.area && NAMES[base.area] ? base.area : "limassol";
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/weather/${id}`).then((r) => (r.ok ? r.json() : null)).then((j: Now | null) => { if (live) setNow(j && typeof j.t === "number" ? j : null); }).catch(() => {});
    return () => { live = false; };
  }, [id]);
  const s = now ? symbolInfo(now.sym) : null;
  const wet = s ? s.icon === "rain" || s.icon === "storm" || s.icon === "snow" : false;
  return (
    <p className="today-line" aria-live="polite">
      {now && s ? (
        <>
          <span className="today-dot" aria-hidden="true" />
          <span><b>{Math.round(now.t)}° in {NAMES[id]} now</b>, {s.label.toLowerCase()}. {wet ? <>A day for indoors. <Link prefetch={false} href="/indoor-fun">Indoor ideas ›</Link></> : <>A good day to be outside. <Link prefetch={false} href="/today">Plan my day ›</Link></>}</span>
        </>
      ) : null}
    </p>
  );
}
