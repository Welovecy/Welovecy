"use client";
import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { campaignOf, daysBucket, gapBucket } from "@/lib/campaign";
import { DAYS_KEY } from "@/lib/mode";

/**
 * Our own testing is kept out of the numbers: open any page once with ?team=1 on a phone or laptop we test on and that browser
 * stops being counted (?team=0 counts it again). The flag lives on that device only.
 */
function isTeam(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get("team");
    if (q === "1") window.localStorage.setItem("wlc-team", "1");
    if (q === "0") window.localStorage.removeItem("wlc-team");
    return window.localStorage.getItem("wlc-team") === "1";
  } catch { return false; }
}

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
  // Coming back (17 Dec 2026): once per day per phone, one "Return" event with two coarse groups: how many different days this
  // phone has opened the site and how long since the last one. The count lives on the phone (the three modes already keep it);
  // we receive only the groups, never a date, an id or anything that could single a phone out. This is our retention measure.
  useEffect(() => {
    try {
      if (navigator.webdriver || isTeam()) return;
      const today = new Date().toISOString().slice(0, 10), last = window.localStorage.getItem("wlc-ret");
      if (last === today) return;
      const n = Number((window.localStorage.getItem(DAYS_KEY) || "").split("|")[1]) || 1;
      const w = window as unknown as { va?: (...p: unknown[]) => void; vaq?: unknown[][] };
      if (!w.va) w.va = (...p: unknown[]) => { (w.vaq = w.vaq || []).push(p); };
      window.localStorage.setItem("wlc-ret", today);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
      track("Return", { days: daysBucket(n), gap: gapBucket(last, today), app: standalone ? "home screen" : "browser" });
    } catch {}
  }, []);
  return <Analytics beforeSend={(e) => (typeof navigator !== "undefined" && (navigator.webdriver || isTeam()) ? null : e)} />;
}
