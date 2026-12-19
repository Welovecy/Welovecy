"use client";
import { track } from "@vercel/analytics";
import { useEffect, useRef } from "react";
import { MAP3D_WARM } from "@/lib/map3d";

// The door to the 3D scene. The scene is its own page, so the work here is making the step feel like one product:
// 1. Warm-up: when the door scrolls into view the page and its small index are fetched ahead (a few KB). The engine (about 230 KB)
//    is fetched ahead only after the door has stayed in view for two seconds on a good connection with data saver off, or at the
//    first touch of the door.
// 2. The tap: the loading screen's own picture fades in over this page first, then the browser moves on, so there is no white
//    or black gap; browsers with same-origin view transitions cross-fade the two pages as well.
// 3. Coming back: the browser restores this page where it was; the cover is cleared when the page is shown again.
const warmed = new Set<string>();
function warm(href: string, as?: string) { if (!href || warmed.has(href)) return; warmed.add(href); const l = document.createElement("link"); l.rel = "prefetch"; l.href = href; if (as) l.as = as; document.head.appendChild(l); }
function goodLine() { const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection; return !c || (!c.saveData && (c.effectiveType ?? "4g") === "4g"); }
function still() { const h = +new Date().toLocaleString("en-GB", { timeZone: "Asia/Nicosia", hour: "numeric", hour12: false }); return `/3d/protaras/${h >= 7 && h < 16 ? "day" : "dusk"}.jpg`; }

// `plain`: a scene other than Protaras (Paphos so far), which has no still of its own yet: no warm-up of Protaras files, a plain cover.
export function See3d({ href, title, sub, from, id, name, plain }: { href: string; title: string; sub: string; from: string; id?: string; name?: string; plain?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const clear0 = () => { document.querySelector(".see3d-cover")?.remove(); document.getElementById("see3d-vt")?.remove(); };
    if (plain) { window.addEventListener("pageshow", clear0); return () => window.removeEventListener("pageshow", clear0); }
    let dwell = 0;
    const io = new IntersectionObserver((es) => { const seen = es.some((e) => e.isIntersecting); window.clearTimeout(dwell); if (!seen) return;
      warm(MAP3D_WARM.page, "document"); warm(MAP3D_WARM.meta, "fetch");
      // the engine is the heavy part: only when the door has stayed on screen for two seconds, on a good connection, with data saver off
      if (goodLine()) dwell = window.setTimeout(() => { io.disconnect(); warm(MAP3D_WARM.css, "style"); warm(MAP3D_WARM.js, "script"); warm(still(), "image"); }, 2000); }, { threshold: 0.6 });
    io.observe(el);
    const clear = () => { document.querySelector(".see3d-cover")?.remove(); document.getElementById("see3d-vt")?.remove(); };
    window.addEventListener("pageshow", clear);
    return () => { io.disconnect(); window.clearTimeout(dwell); window.removeEventListener("pageshow", clear); };
  }, [plain]);
  const touch = () => { if (plain) return; warm(MAP3D_WARM.css, "style"); warm(MAP3D_WARM.js, "script"); warm(still(), "image"); };
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    try { track("Map3d open", { from }); } catch {}
    try { sessionStorage.setItem("wlc-3d", JSON.stringify({ id: id ?? null, n: name ?? null, back: location.pathname })); } catch {}
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (!document.getElementById("see3d-vt")) { const st = document.createElement("style"); st.id = "see3d-vt"; st.textContent = "@view-transition{navigation:auto}"; document.head.appendChild(st); }
    const cover = document.createElement("div"); cover.className = "see3d-cover"; cover.style.backgroundImage = plain ? "radial-gradient(90% 70% at 50% 62%,#24303a 0,#171c22 55%,#12161a 100%)" : `linear-gradient(rgba(12,20,28,.30),rgba(12,20,28,.74)),url(${still()})`;
    const eb = document.createElement("small"); eb.textContent = "WE LOVE CYPRUS · FIRST RELEASE"; const h = document.createElement("b"); h.textContent = name ?? "Protaras Riviera in 3D"; cover.append(eb, h);
    document.body.appendChild(cover); requestAnimationFrame(() => cover.classList.add("on"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => { window.location.href = href; }, reduce ? 0 : 260);
  };
  return (
    <a ref={ref} href={href} className="see3d" onClick={go} onTouchStart={touch} onPointerEnter={touch}>
      <span className="see3d-ic" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></svg>
      </span>
      <span className="see3d-t"><b>{title}</b><small>{sub}</small></span>
      <span className="see3d-new">New</span>
    </a>
  );
}
