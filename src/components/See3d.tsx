"use client";
import { track } from "@vercel/analytics";

/** The door to the 3D scene. A plain link: the scene is its own page and loads only after this tap, so the page it sits on stays fast. */
export function See3d({ href, title, sub, from }: { href: string; title: string; sub: string; from: string }) {
  return (
    <a href={href} className="see3d" onClick={() => { try { track("Map3d open", { from }); } catch {} }}>
      <span className="see3d-ic" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></svg>
      </span>
      <span className="see3d-t"><b>{title}</b><small>{sub}</small></span>
      <span className="see3d-new">New</span>
    </a>
  );
}
