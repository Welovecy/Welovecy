import "@/app/beaches/beaches.css";
import Link from "next/link";
import type { Poi } from "@/lib/types";
import { BLUE_FLAG_CRITERIA, beachDescription, kidsAnswer, waterLine } from "@/lib/beachNotes";

/** On every beach page: what it is, a straight "good for kids?" answer with what it's based on, and the water. */
export function BeachNotes({ r, area }: { r: Poi; area?: string }) {
  const k = kidsAnswer(r);
  const w = waterLine(r);
  return (
    <section className="bn" aria-labelledby={`bn-${r.i}`}>
      <p className="bn-desc">{beachDescription(r, area)}</p>
      <div className="bn-kids ios-card">
        <div className="bn-kids-top">
          <h2 id={`bn-${r.i}`}>Good for kids?</h2>
          <span className={`capsule bn-v ${k.verdict}`}>{k.label}</span>
        </div>
        <p>{k.line}</p>
        <p className="bn-basis">Based on: {k.basis.join(", ")}. From the official beach register; facilities can change by season.</p>
        {k.verdict === "good" ? <Link href="/beaches/for-families" className="bn-basis">More beaches for families ›</Link> : null}
      </div>
      {w ? (
        <p className="bn-water">
          {w.flagNote ? <>Blue Flag beaches must meet the &ldquo;excellent&rdquo; bathing water standard (<a href={BLUE_FLAG_CRITERIA} target="_blank" rel="noopener noreferrer">criteria</a>). </> : null}
          {w.href ? <>Water quality: <a href={w.href} target="_blank" rel="noopener noreferrer">official bathing water profile</a> from the Department of Environment.</> : null}
        </p>
      ) : null}
    </section>
  );
}
