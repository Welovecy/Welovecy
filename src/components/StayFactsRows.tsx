import { Fragment } from "react";
import { stayFacts, stayLines } from "@/lib/stayFacts";
import { seaLine, seaMetres } from "@/lib/sea";

/** What the hotel says about who it is for, each line with its source and the day we read it, and "By the sea" where its pin is within 150 m of the shore (ours, labelled as an estimate). Nothing shows when we hold nothing. */
export function StayFactsRows({ id }: { id: string }) {
  const f = stayFacts(id); const sea = seaMetres(id);
  const lines = f ? stayLines(f) : []; if (!lines.length && sea === undefined) return null;
  return (
    <section className="stay-facts" aria-label="About this place to stay">
      {sea !== undefined ? <p><b>By the sea</b><span>{seaLine(sea)}</span><small>Worked out by We Love Cyprus from the mapped coastline. Not every stretch of shore is a beach.</small></p> : null}
      {lines.map((l) => (
        <p key={l.k}><b>{l.label}</b><span>{l.text}</span>{l.sites ? <small>As listed by {l.sites.map((s, i) => <Fragment key={s.url}>{i ? (i === l.sites!.length - 1 ? " and " : ", ") : ""}<a href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.name}</a></Fragment>)}, read {l.checked}</small> : <small>From <a href={l.src} target="_blank" rel="noopener noreferrer nofollow">{l.group ? "its hotel group\u2019s website" : "the hotel\u2019s own website"}</a>, read {l.checked}</small>}</p>
      ))}
    </section>
  );
}
