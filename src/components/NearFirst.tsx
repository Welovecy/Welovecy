"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { locate, saveHere } from "@/lib/here";
import type { LL } from "@/lib/types";

/**
 * Nearest first, on any page that lists things area by area. Put <NearBar /> before the groups and <NearBoot /> after
 * them, inside the same grid or flex parent, and give each group data-near="lat,lng". The groups stay in the page in
 * their written order (search engines and screen readers read that); CSS `order` shows the nearest first.
 * The point is where the phone is (after a tap; worked out on the phone, never sent) or the hotel set on it.
 * `applyNear` must stay self-contained: its source is also run as an inline script, so a first visit is in the
 * right order before the first paint and nothing moves.
 */
function applyNear(bar: HTMLElement, ll: number[], from: string) {
  const box = bar.parentElement; if (!box) return;
  const kids = Array.prototype.slice.call(box.children) as HTMLElement[];
  const tagged = kids.filter((k) => k.dataset && k.dataset.near);
  if (!tagged.length) return;
  const far = (k: HTMLElement) => { const p = k.dataset.near!.split(","); const y = (+p[0] - ll[0]) * 111, x = (+p[1] - ll[1]) * 91; return y * y + x * x; };
  let seen = false;
  kids.forEach((k) => { if (k.dataset && k.dataset.near) seen = true; else k.style.order = seen ? "1000" : "0"; });
  tagged.sort((a, b) => far(a) - far(b)).forEach((k, i) => { k.style.order = String(i + 1); });
  const say = bar.querySelector(".near-say"); if (say) say.textContent = "Nearest first, from " + from + ".";
  bar.dataset.on = "1";
}
const point = `function(){try{var h=JSON.parse(sessionStorage.getItem("wlc-here-v1")||"null");if(h&&Date.now()-h.at<18e5)return[h.ll,"where you are"];var b=JSON.parse(localStorage.getItem("wlc-base-v2")||"null");if(b&&b.ll)return[b.ll,b.n]}catch(e){}return null}`;
const readPoint = (): [number[], string] | null => {
  try {
    const h = JSON.parse(sessionStorage.getItem("wlc-here-v1") || "null") as { ll: number[]; at: number } | null;
    if (h && Date.now() - h.at < 18e5) return [h.ll, "where you are"];
    const b = JSON.parse(localStorage.getItem("wlc-base-v2") || "null") as { ll?: number[]; n: string } | null;
    if (b?.ll) return [b.ll, b.n];
  } catch {}
  return null;
};
const inCy = (ll: LL) => ll[0] > 34.4 && ll[0] < 35.8 && ll[1] > 32.1 && ll[1] < 34.7;

export function NearBar({ wrap, by = "area" }: { wrap?: boolean; by?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [say, setSay] = useState(`Listed by ${by}.`);
  // arriving from another page of the site the inline script does not run, so do the same here before paint
  useLayoutEffect(() => { const p = readPoint(); if (p && bar.current) { applyNear(bar.current, p[0], p[1]); setSay(`Nearest first, from ${p[1]}.`); } }, []);
  const find = async () => {
    setBusy(true); setMsg("");
    const ll = await locate();
    setBusy(false);
    if (!ll) { setMsg("We could not get your location. Allow it for this site in your phone's settings."); return; }
    if (!inCy(ll)) { setMsg("You look to be outside Cyprus right now, so the list stays as it is."); return; }
    saveHere(ll);
    if (bar.current) applyNear(bar.current, ll, "where you are");
    setSay("Nearest first, from where you are.");
    try { track("Near first", { page: location.pathname }); } catch {}
  };
  return (
    <div ref={bar} id="near-bar" className={wrap ? "near-bar wrap" : "near-bar"}>
      <button type="button" className="near-btn press" onClick={find} disabled={busy}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z" /></svg>
        {busy ? "Finding you…" : "Near me"}
      </button>
      {msg ? <span className="near-msg" role="status">{msg}</span> : <span className="near-say" suppressHydrationWarning>{say}</span>}
    </div>
  );
}

export function NearBoot() {
  const js = `(function(){var bar=document.getElementById("near-bar");if(!bar)return;var p=(${point})();if(p)(${applyNear.toString()})(bar,p[0],p[1])})()`;
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: js }} />;
}
