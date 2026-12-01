"use client";
import { useEffect } from "react";
import { track } from "@vercel/analytics";

/**
 * One "Arrive" event on the first page of each visit: where the visitor came from and where they landed.
 * The source comes from our own short tag (?s=fb-group, ig, wa, share, list, qr…), a utm_source, the home
 * screen app, or the referrer's site. Nothing personal: no ids, no location. Lets us see which posts and shares work.
 */
export function Arrive() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("wlc-arrive")) return;
      sessionStorage.setItem("wlc-arrive", "1");
    } catch { return; }
    const p = new URLSearchParams(location.search);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    const ua = navigator.userAgent;
    let ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
    const src = (p.get("s") || p.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 20)
      || (standalone ? "app" : "")
      || (/FBAN|FBAV|FB_IAB/i.test(ua) || /facebook|fb\.com/.test(ref) ? "facebook" : "")
      || (/Instagram/i.test(ua) || /instagram/.test(ref) ? "instagram" : "")
      || (/google\./.test(ref) ? "google" : /bing\.|duckduckgo|yahoo/.test(ref) ? "search" : "")
      || (ref && !ref.endsWith("welovecy.com") ? "other" : "direct");
    try { track("Arrive", { src, page: location.pathname.slice(0, 100) }); } catch {}
  }, []);
  return null;
}
