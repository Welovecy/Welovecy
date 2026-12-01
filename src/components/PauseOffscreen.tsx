"use client";
import { useEffect } from "react";

/**
 * Looping ambient animations (the hero sea, glow, sparkles, the demo pin) keep the phone busy even when
 * they're scrolled away. This pauses them while off screen, without changing how they look.
 */
const SEL = ".stage, .vhero, .demo, .radar";
export function PauseOffscreen() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((list) => {
      for (const e of list) e.target.toggleAttribute("data-off", !e.isIntersecting);
    });
    const seen = new WeakSet<Element>();
    const scan = () => document.querySelectorAll(SEL).forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
    scan();
    let t: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 300); });
    mo.observe(document.body, { childList: true, subtree: true });
    const hide = () => document.documentElement.toggleAttribute("data-hidden", document.hidden);
    document.addEventListener("visibilitychange", hide);
    return () => { clearTimeout(t); io.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", hide); };
  }, []);
  return null;
}
