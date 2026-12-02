"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "@vercel/analytics";
import { SlidePill } from "./SlidePill";

export interface PvPhoto { u: string; w: number; h: number; place?: { name: string; href?: string }; cap?: string }
export interface PvPlace { name: string; href: string; n: number }
interface Props {
  name: string; area: string; bio?: string; ig?: string; avatar: string; badge: string;
  cover?: PvPhoto; photos: PvPhoto[]; places: PvPlace[]; url: string;
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>
);
const IgIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
);

/** A contributor's profile, laid out like a profile in an iPhone app. */
export function ProfileView(p: Props) {
  const [tab, setTab] = useState<"photos" | "places">("photos");
  const [view, setView] = useState<number | null>(null);
  const [bar, setBar] = useState(false);
  const [msg, setMsg] = useState("");
  const head = useRef<HTMLDivElement>(null);
  // the page sits in an animated wrapper, so fixed layers (top bar, viewer) go straight into <body>
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const el = head.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting), { rootMargin: "-56px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const share = async () => {
    const link = `${p.url}?utm_source=share&utm_medium=profile`;
    try { track("Profile share", { who: p.name }); } catch {}
    try {
      if (navigator.share) { await navigator.share({ title: `${p.name}'s Cyprus`, url: link }); return; }
      await navigator.clipboard.writeText(link);
      setMsg("Link copied"); setTimeout(() => setMsg(""), 1800);
    } catch {}
  };

  return (
    <>
      {mounted ? createPortal(<div className={`pf-bar${bar ? " on" : ""}`} aria-hidden={!bar}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.avatar} alt="" width={28} height={28} />
        <strong>{p.name}</strong>
        <button type="button" className="pf-bar-share press" onClick={share} aria-label="Share this profile" tabIndex={bar ? 0 : -1}><ShareIcon /></button>
      </div>, document.body) : null}

      <div className="pf-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.cover ? <img src={p.cover.u} alt="" width={p.cover.w} height={p.cover.h} fetchPriority="high" /> : null}
      </div>

      <div className="wrap pf">
        <div className="pf-head" ref={head}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pf-ava" src={p.avatar} alt={p.name} width={96} height={96} />
          <h1 className="ios-big">{p.name}</h1>
          <p className="pf-area">{p.area}</p>
          <span className="capsule gold">{p.badge}</span>
          {p.bio ? <p className="pf-bio">{p.bio}</p> : null}
          <div className="ios-btns">
            <button type="button" className="pill-btn press" onClick={share}><ShareIcon />{msg || "Share"}</button>
            {p.ig ? <a className="pill-btn ghost press" href={`https://www.instagram.com/${p.ig}/`} target="_blank" rel="noopener noreferrer"><IgIcon />Instagram</a> : null}
          </div>
        </div>

        <div className="seg t-pills pf-seg" role="tablist" aria-label="Show">
          <button type="button" role="tab" aria-selected={tab === "photos"} onClick={() => setTab("photos")}>Photos <span className="pf-n">{p.photos.length}</span></button>
          <button type="button" role="tab" aria-selected={tab === "places"} onClick={() => setTab("places")}>Places <span className="pf-n">{p.places.length}</span></button>
          <SlidePill k={tab} />
        </div>
      </div>

      {tab === "photos" ? (
        <ul className="pf-grid" aria-label={`Photos by ${p.name}`}>
          {p.photos.map((ph, i) => (
            <li key={ph.u}>
              <button type="button" className="press" onClick={() => setView(i)} aria-label={`Open photo ${i + 1}${ph.place ? `, ${ph.place.name}` : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${ph.u}?w=480`} alt="" loading={i < 9 ? "eager" : "lazy"} decoding="async" width={240} height={240} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="wrap pf">
          <ul className="ios-group">
            {p.places.map((pl) => (
              <li key={pl.href}>
                <Link className="ios-row" href={pl.href} prefetch={false}>
                  <span className="ios-row-t"><strong>{pl.name}</strong><span>{pl.n === 1 ? "1 photo" : `${pl.n} photos`}</span></span>
                  <span className="ios-chev" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view != null && mounted ? createPortal(<Viewer photos={p.photos} start={view} who={p.name} onClose={() => setView(null)} />, document.body) : null}
    </>
  );
}

/** Full-screen photos: swipe sideways, Esc or the back gesture closes it. */
function Viewer({ photos, start, who, onClose }: { photos: PvPhoto[]; start: number; who: string; onClose: () => void }) {
  const track_ = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(start);
  const closed = useRef(false);
  const close = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    if (history.state?.wlcViewer) history.back(); else onClose();
  }, [onClose]);

  useEffect(() => {
    history.pushState({ ...(history.state ?? {}), wlcViewer: true }, "");
    const pop = () => { closed.current = true; onClose(); };
    window.addEventListener("popstate", pop);
    const el = track_.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    const prev = document.activeElement as HTMLElement | null;
    el?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("popstate", pop); document.documentElement.style.overflow = ""; prev?.focus?.(); };
  }, [onClose, start]);

  useEffect(() => {
    const el = track_.current;
    if (!el) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setI(Math.round(el.scrollLeft / el.clientWidth))); };
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  const go = (n: number) => {
    const el = track_.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, n)) * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };
  const ph = photos[i];
  return (
    <div className="pv" role="dialog" aria-modal="true" aria-label={`Photos by ${who}`}
      onKeyDown={(e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
      <div className="pv-top">
        <button type="button" className="pv-close press" onClick={close} aria-label="Close">✕</button>
        <span className="pv-count" aria-live="polite">{i + 1} of {photos.length}</span>
        <span />
      </div>
      <div className="pv-track" ref={track_} tabIndex={-1}>
        {photos.map((x, n) => (
          <div className="pv-slide" key={x.u}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.u} alt={[x.place?.name, x.cap].filter(Boolean).join(": ") || `Photo by ${who}`} loading={Math.abs(n - start) < 2 ? "eager" : "lazy"} decoding="async" />
          </div>
        ))}
      </div>
      <div className="pv-foot">
        {ph?.cap ? <p>{ph.cap}</p> : null}
        {ph?.place ? (ph.place.href ? <Link className="pv-place press" href={ph.place.href} onClick={() => { closed.current = true; }}>{ph.place.name} ›</Link> : <span className="pv-place">{ph.place.name}</span>) : null}
      </div>
      <button type="button" className="hs-arrow hs-prev" aria-label="Previous photo" onClick={() => go(i - 1)} disabled={i === 0}>‹</button>
      <button type="button" className="hs-arrow hs-next" aria-label="Next photo" onClick={() => go(i + 1)} disabled={i === photos.length - 1}>›</button>
    </div>
  );
}
