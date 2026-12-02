"use client";
import { useEffect, useRef } from "react";

/** A shared link with ?photo=N opens the hero on that photo (1 is the first). */
export function PhotoParam() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const n = Number(new URLSearchParams(location.search).get("photo"));
    if (!Number.isInteger(n) || n < 2) return;
    const track = ref.current?.closest("header")?.querySelector<HTMLElement>(".hs-track");
    if (!track) return;
    const go = () => { track.scrollLeft = (n - 1) * track.clientWidth; };
    requestAnimationFrame(go);
  }, []);
  return <span ref={ref} hidden />;
}
