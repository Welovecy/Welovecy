"use client";
import { track } from "@vercel/analytics";
import { shareUrl } from "@/lib/share";

/**
 * "Send on WhatsApp": the page you are on, with a line that says why it is worth opening. Most of our sharing is private and
 * practical (a family group, a neighbour), which is WhatsApp, not a public post. The link is tagged so a visit that arrives
 * from it is counted as a share of this kind of page.
 */
export function SendWhatsApp({ text, kind, label = "Send on WhatsApp", className = "btn btn-ghost" }: { text: string; kind: string; label?: string; className?: string }) {
  const go = () => {
    try { track("Share", { page: location.pathname.slice(0, 100), how: "whatsapp" }); } catch {}
    const url = shareUrl(window.location.href, `wa-${kind}`);
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer");
  };
  return <button type="button" className={className} onClick={go}>{label}</button>;
}
