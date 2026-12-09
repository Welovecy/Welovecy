"use client";
import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { campaignOf } from "@/lib/campaign";

/** Page views and events, minus automated browsers (our screenshot and check jobs, and bots that admit to being automated). */
export function SiteAnalytics() {
  // A visit that arrives on a tagged link (a Facebook post or reply, a sticker) is counted once per visit as a "Campaign" event,
  // because our analytics plan does not report the tags themselves. Only the campaign's name and the page: nothing about the person.
  useEffect(() => {
    try {
      if (navigator.webdriver) return;
      const c = campaignOf(window.location.search);
      if (!c) return;
      const key = `wlc-camp-${c.name}`;
      if (window.sessionStorage.getItem(key)) return;
      // The analytics script sets up its queue a moment after the page starts, and an event sent before that is dropped without a word.
      // So make the same queue ourselves if it is not there yet (found on 9 Dec: the first test visit was never counted).
      const w = window as unknown as { va?: (...p: unknown[]) => void; vaq?: unknown[][] };
      if (!w.va) w.va = (...p: unknown[]) => { (w.vaq = w.vaq || []).push(p); };
      window.sessionStorage.setItem(key, "1");
      track("Campaign", { name: c.name, from: c.from, page: window.location.pathname.replace(/\/(cy|wlc|mk)-[\w-]+/g, "/[id]").slice(0, 60) });
    } catch {}
  }, []);
  return <Analytics beforeSend={(e) => (typeof navigator !== "undefined" && navigator.webdriver ? null : e)} />;
}
