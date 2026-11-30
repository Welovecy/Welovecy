"use client";
import { useLayoutEffect, useRef } from "react";

/**
 * The highlight behind the chosen option slides to the new one instead of jumping
 * (transitions.dev "tabs sliding"). Drop it in as the first child of a segmented control;
 * it measures the selected button (aria-selected="true" or .on) and snaps into place on
 * first paint and on resize, then animates on every change after that.
 */
export function SlidePill({ k }: { k: string | number }) {
  const pill = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = pill.current, bar = el?.parentElement;
    if (!el || !bar) return;
    const place = (animate: boolean) => {
      const on = bar.querySelector<HTMLElement>('[aria-selected="true"], .on');
      if (!on) { el.style.opacity = "0"; return; }
      if (!animate) el.style.transition = "none";
      el.style.opacity = "1";
      el.style.width = `${on.offsetWidth}px`;
      el.style.height = `${on.offsetHeight}px`;
      el.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
      if (!animate) { void el.offsetWidth; el.style.transition = ""; }
      bar.classList.add("is-pilled"); // until now the selected button keeps its own highlight, so nothing flashes before the script runs
    };
    place(!first.current);
    first.current = false;
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [k]);
  return <span ref={pill} className="t-pill" aria-hidden="true" />;
}
