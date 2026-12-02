"use client";
import { shareUrl, pageKind } from "@/lib/share";
import { track } from "@vercel/analytics";
import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [msg, setMsg] = useState("");
  const share = async () => {
    const url = shareUrl(window.location.href, pageKind(location.pathname));
    try { track("Share", { page: location.pathname, how: "share" in navigator ? "share" : "copy" }); } catch {}
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setMsg("Link copied");
    } catch {
      setMsg("");
    }
    setTimeout(() => setMsg(""), 1800);
  };
  return (
    <button className="save" type="button" onClick={share}>
      {msg || "Share"}
    </button>
  );
}
