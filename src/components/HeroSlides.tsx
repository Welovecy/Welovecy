"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";

export interface Slide { u: string; t: string; by?: { name: string; href: string; avatar: string } }

/**
 * More photos of a place, swiped sideways inside the hero. Native scroll-snap does the moving,
 * so it follows the finger and needs no animation of our own; dots and arrows only jump.
 */
export function HeroSlides({ slides, place }: { slides: Slide[]; place: string }) {
  const track_ = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const seen = useRef(false);
  useEffect(() => {
    const el = track_.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const n = Math.round(el.scrollLeft / el.clientWidth);
        setI(n);
        if (n > 0 && !seen.current) { seen.current = true; try { track("Hero swipe", { place }); } catch {} }
      });
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [place]);
  const go = (n: number) => {
    const el = track_.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, n)) * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };
  const by = slides[i]?.by;
  return (
    <>
      <div className="hs-track" ref={track_} tabIndex={0} aria-roledescription="carousel" aria-label={`Photos of ${place}`}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
        {slides.map((s, n) => (
          <div className="hs-slide" key={s.u} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${slides.length}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.u} alt={s.t} decoding="async" loading={n ? "lazy" : "eager"} fetchPriority={n ? "low" : "high"} />
          </div>
        ))}
      </div>
      <div className="hs-top">
        {by ? (
          <Link className="hs-by" href={by.href}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={by.avatar} alt="" width={24} height={24} />
            <span>Photo by <b>{by.name}</b></span>
          </Link>
        ) : <span />}
        <span className="hs-count" aria-live="polite">{i + 1} / {slides.length}</span>
      </div>
      <button type="button" className="hs-arrow hs-prev" aria-label="Previous photo" onClick={() => go(i - 1)} disabled={i === 0}>‹</button>
      <button type="button" className="hs-arrow hs-next" aria-label="Next photo" onClick={() => go(i + 1)} disabled={i === slides.length - 1}>›</button>
    </>
  );
}
