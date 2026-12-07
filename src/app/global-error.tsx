"use client";
import { useEffect } from "react";

/**
 * The last safety net: if a page still fails in the browser, say so plainly and offer a fresh load, in place of the
 * blank "Application error" screen. A failed script file (an old saved page after a release) reloads by itself once.
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const fresh = () => {
    const go = () => location.reload();
    try { if ("caches" in window) { caches.keys().then((k) => Promise.all(k.map((n) => caches.delete(n)))).then(go, go); return; } } catch {}
    go();
  };
  useEffect(() => {
    if (!/ChunkLoadError|Loading chunk|dynamically imported module/.test(`${error?.name} ${error?.message}`)) return;
    try { if (sessionStorage.getItem("wlc-fresh")) return; sessionStorage.setItem("wlc-fresh", "1"); } catch { return; }
    fresh();
  }, [error]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#FBFAF7", color: "#1D1D1F", fontFamily: "system-ui, -apple-system, sans-serif", padding: 24, textAlign: "center" }}>
        <div style={{ maxWidth: 340, display: "grid", gap: 14 }}>
          <h1 style={{ fontSize: 26, margin: 0, letterSpacing: "-0.02em" }}>This page needs a fresh start.</h1>
          <p style={{ margin: 0, color: "#5D5D62", lineHeight: 1.5 }}>We updated We Love Cyprus while you had it open. One tap loads the new version.</p>
          <button type="button" onClick={fresh} style={{ justifySelf: "center", border: 0, borderRadius: 999, background: "#0A64A6", color: "#fff", font: "600 16px system-ui, sans-serif", padding: "12px 22px" }}>Load the new version</button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ color: "#0A64A6", fontSize: 15 }}>Or go to the home page</a>
        </div>
      </body>
    </html>
  );
}
