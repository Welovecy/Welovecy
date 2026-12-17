/** A question a visitor suggests for the Quiz Club. Cleaned and checked here; saved privately; never published by code. */
export interface Suggestion { sid: string; at: string; kind: "fact" | "fun" | "old"; q: string; a: string; src: string; name: string; credit: boolean }
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function readSuggestion(b: Record<string, unknown>, at: string, sid: string): { doc: Suggestion } | { error: string } {
  const q = clean(b.q, 300), a = clean(b.a, 160);
  if (q.length < 10) return { error: "Please write the question in full." };
  if (!a) return { error: "Please add the right answer." };
  const kind = b.kind === "fun" || b.kind === "old" ? b.kind : "fact";
  // a first name only: no surnames, emails or numbers are kept in this field
  const name = clean(b.name, 40).split(" ")[0].replace(/[^\p{L}'-]/gu, "");
  return { doc: { sid, at, kind, q, a, src: clean(b.src, 300), name, credit: b.credit === "yes" && !!name } };
}
