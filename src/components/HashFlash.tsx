"use client";
import { useEffect } from "react";

/**
 * Deep links: when a page opens at #something (an event, a weekend item), bring it into view
 * under the header and give it a brief highlight so the eye lands on it.
 */
export function HashFlash() {
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id || !/^[\w-]{1,80}$/.test(id)) return;
      const el = document.getElementById(id);
      if (!el) return;
      // a link to something inside a closed fold-out opens it first
      for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      el.classList.remove("is-flash");
      void el.offsetWidth;
      el.classList.add("is-flash");
      window.setTimeout(() => el.classList.remove("is-flash"), 1600);
    };
    const t = window.setTimeout(go, 120);
    window.addEventListener("hashchange", go);
    return () => { window.clearTimeout(t); window.removeEventListener("hashchange", go); };
  }, []);
  return null;
}
