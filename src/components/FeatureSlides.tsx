"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import type { Feature } from "@/lib/explore";

const Arrow = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/**
 * Feature slides: swipe on a phone (native scroll snap, the next slide peeks in), arrows on a laptop,
 * dots everywhere. No autoplay, so nothing moves unless the visitor moves it.
 */
export function FeatureSlides({ slides }: { slides: Feature[] }) {
  const track_ = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = track_.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.i));
    }, { root: el, threshold: 0.6 });
    el.querySelectorAll<HTMLElement>(".fs-slide").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [slides.length]);

  const go = (i: number) => {
    const el = track_.current;
    const s = el?.querySelectorAll<HTMLElement>(".fs-slide")[i];
    if (!el || !s) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: s.offsetLeft - el.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  if (!slides.length) return null;
  return (
    <section className="fs" aria-roledescription="carousel" aria-label="Featured">
      <div className="fs-track" ref={track_}>
        {slides.map((f, i) => (
          <Link key={f.id} href={f.href} className="ex-feature fs-slide" data-i={i} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: ${f.title}`}
            style={f.img ? undefined : { background: f.tone }} onClick={() => { try { track("Feature", { id: f.id, slot: String(i + 1) }); } catch {} }}>
            {f.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.img} srcSet={f.small ? `${f.small} 900w, ${f.img} 1932w` : undefined} sizes={f.small ? "(max-width: 759px) 300px, 1180px" : undefined} alt={f.alt ?? ""} style={f.pos ? { objectPosition: f.pos } : undefined} fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} width={1600} height={900} />
            ) : <span className="fs-glow" aria-hidden="true" />}
            <span className="ex-feature-txt">
              <span className="ex-feature-eye">{f.eyebrow}</span>
              <b>{f.title}</b>
              <span className="fs-line">{f.line}</span>
              <span className="ex-feature-cta">{f.cta} <Arrow /></span>
            </span>
          </Link>
        ))}
      </div>
      {slides.length > 1 ? (
        <div className="fs-nav">
          <button type="button" className="fs-arrow" aria-label="Previous" onClick={() => go(Math.max(0, at - 1))} disabled={at === 0}>‹</button>
          <div className="fs-dots" role="group" aria-label="Choose a slide">
            {slides.map((f, i) => <button key={f.id} type="button" aria-label={f.title} aria-current={i === at} onClick={() => go(i)} />)}
          </div>
          <button type="button" className="fs-arrow" aria-label="Next" onClick={() => go(Math.min(slides.length - 1, at + 1))} disabled={at === slides.length - 1}>›</button>
        </div>
      ) : null}
      {slides[at]?.src ? <p className="fs-src">Source: <a href={slides[at].src!.u} target="_blank" rel="noopener noreferrer">{slides[at].src!.t}</a></p> : <p className="fs-src" aria-hidden="true">&nbsp;</p>}
    </section>
  );
}
