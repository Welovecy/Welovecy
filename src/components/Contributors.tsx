"use client";
import { useState } from "react";
import { track } from "@vercel/analytics";

/** Share a contributor's profile: the phone's share sheet, or copy the link. */
export function ShareProfile({ url, name }: { url: string; name: string }) {
  const [msg, setMsg] = useState("");
  const share = async () => {
    const link = `${url}?utm_source=share&utm_medium=profile`;
    track("Profile share", { who: name });
    try {
      if (navigator.share) { await navigator.share({ title: `${name}'s Cyprus`, text: `${name}'s Cyprus, on We Love Cyprus`, url: link }); return; }
      await navigator.clipboard.writeText(link);
      setMsg("Link copied");
    } catch { setMsg(""); }
    setTimeout(() => setMsg(""), 1800);
  };
  return <button type="button" className="btn btn-primary" onClick={share}>{msg || "Share this profile"}</button>;
}
