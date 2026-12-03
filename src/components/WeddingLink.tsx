"use client";
import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { shareUrl } from "@/lib/share";

export type WlTown = { id: string; name: string; href: string; n: number };

/** "Send your guests one link": pick the wedding town, share a /trip link with the town and its licensed hotels. */
export function WeddingLink({ towns }: { towns: WlTown[] }) {
  const [id, setId] = useState(towns[0]?.id ?? "");
  const [msg, setMsg] = useState("");
  const t = towns.find((x) => x.id === id) ?? towns[0];
  if (!t) return null;
  const share = async () => {
    const url = shareUrl(new URL(t.href, location.origin).toString(), "wedding");
    try { track("Wedding link", { town: t.id, how: "share" in navigator ? "share" : "copy" }); } catch {}
    try {
      if (navigator.share) { await navigator.share({ title: `Our wedding in ${t.name}`, text: "Where to stay and what to do around our wedding:", url }); return; }
      await navigator.clipboard.writeText(url);
      setMsg("Link copied");
    } catch { setMsg(""); }
    setTimeout(() => setMsg(""), 1800);
  };
  return (
    <div className="ios-card ios-spots wl">
      <span className="capsule gold">One link for everyone</span>
      <h2>Send your guests one link</h2>
      <p>Pick where you&apos;re marrying. Your guests get the town, the hotels licensed for ceremonies there and drive estimates, grouped and nearest first.</p>
      <div className="chips wl-chips" role="group" aria-label="Wedding town">
        {towns.map((x) => <button key={x.id} type="button" className="chip press" aria-pressed={x.id === t.id} onClick={() => setId(x.id)}>{x.name}</button>)}
      </div>
      <div className="wl-act">
        <button type="button" className="pill-btn press" onClick={share}>{msg || "Share the link"}</button>
        <Link prefetch={false} className="wl-peek" href={t.href} onClick={() => { try { track("Wedding link", { town: t.id, how: "preview" }); } catch {} }}>See what guests get ({t.n} places)</Link>
      </div>
      <p className="wl-foot">Want your own picks instead? Tap the heart on any place or hotel, then Saved, then Send as a trip.</p>
    </div>
  );
}
