"use client";
import { useEffect } from "react";

/** Once per visit, when the Things to do row first comes into view: ring each icon in turn and nudge the row,
 *  so it reads as buttons you can tap and swipe, not decoration. Nothing moves with reduced motion. */
export function ThingsHint({ id }: { id: string }) {
  useEffect(() => {
    const row = document.getElementById(id);
    if (!row || !("IntersectionObserver" in window)) return;
    let seen = false;
    try { seen = sessionStorage.getItem("wlc-things-hint") === "1"; } catch {}
    if (seen) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      try { sessionStorage.setItem("wlc-things-hint", "1"); } catch {}
      if (still) return;
      row.classList.add("th-in");
      // Nudge to show there's more to swipe, only when the row actually scrolls.
      // Timings come from the motion tokens in globals.css.
      if (row.scrollWidth > row.clientWidth + 8) {
        const slow = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--duration-slow")) || 400;
        window.setTimeout(() => row.scrollBy({ left: 56, behavior: "smooth" }), slow * 1.5);
        window.setTimeout(() => row.scrollBy({ left: -56, behavior: "smooth" }), slow * 3);
      }
    }, { threshold: 0.6 });
    io.observe(row);
    return () => io.disconnect();
  }, [id]);
  return null;
}
