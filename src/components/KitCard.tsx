"use client";
import { useState } from "react";
import { track } from "@vercel/analytics";
import type { KitPost } from "@/lib/voices";

/** One ready post in a share kit: read it, copy it, paste it. The text is selectable for phones where copying is refused. */
export function KitCard({ post, voice }: { post: KitPost; voice: string }) {
  const [done, setDone] = useState("");
  const copy = async (what: "post" | "link") => {
    try { await navigator.clipboard.writeText(what === "post" ? post.text : post.link); setDone(what === "post" ? "Post copied" : "Link copied"); }
    catch { setDone("Press and hold the text to copy it"); }
    try { track("Kit copy", { voice, post: post.id, what }); } catch {}
    setTimeout(() => setDone(""), 2500);
  };
  return (
    <article className="kit-card">
      <p className="kit-when">{post.when}</p>
      <h2>{post.title}</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kit-img" src={post.card} alt="" width={1200} height={630} loading="lazy" />
      <p className="kit-text">{post.text}</p>
      <div className="kit-btns">
        <button type="button" className="btn btn-primary press" onClick={() => copy("post")}>Copy post</button>
        <button type="button" className="btn btn-ghost press" onClick={() => copy("link")}>Copy link only</button>
        <span className="kit-done" role="status">{done}</span>
      </div>
    </article>
  );
}
