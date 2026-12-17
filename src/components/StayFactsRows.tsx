import { stayFacts, stayLines } from "@/lib/stayFacts";

/** What the hotel says about who it is for, each line with its source and the day we read it. Nothing shows when we hold nothing. */
export function StayFactsRows({ id }: { id: string }) {
  const f = stayFacts(id); if (!f) return null;
  const lines = stayLines(f); if (!lines.length) return null;
  return (
    <section className="stay-facts" aria-label="Who this hotel is for">
      {lines.map((l) => (
        <p key={l.k}><b>{l.label}</b><span>{l.text}</span><small>From <a href={l.src} target="_blank" rel="noopener noreferrer nofollow">{l.group ? "its hotel group\u2019s website" : "the hotel\u2019s own website"}</a>, read {l.checked}</small></p>
      ))}
    </section>
  );
}
