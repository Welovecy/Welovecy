/** A link that opens Aphrodite on one question: /ask?q=… (for replies in the Facebook group). */
export const ASK_MAX = 160;

/** The question a link carries, tidied: plain text on one line, or null when there is none worth sending. */
export function askQuestion(search: string): string | null {
  const raw = new URLSearchParams(search).get("q");
  if (!raw) return null;
  const q = raw.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, ASK_MAX).trim();
  return q.length >= 3 ? q : null;
}

/** The address to paste: the question first, campaign tags after it. */
export function askHref(q: string, campaign?: string): string {
  const p = new URLSearchParams({ q: q.replace(/\s+/g, " ").trim().slice(0, ASK_MAX) });
  if (campaign) { p.set("utm_source", "facebook"); p.set("utm_medium", "group"); p.set("utm_campaign", campaign); }
  return `/ask?${p.toString()}`;
}
