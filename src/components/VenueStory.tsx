import { IMAGES } from "@/lib/data";
import { nowLine, type VenuePage } from "@/lib/venuePages";

/** The body of a venue page: its story, what it has been recognised for, what is on the table, and where the words came from. */
export function VenueStory({ p, name, today }: { p: VenuePage; name: string; today: string }) {
  const now = nowLine(p, today);
  return (
    <div className="vp rise">
      <div className="vp-story">{p.story.map((s) => <p key={s.slice(0, 24)}>{s}</p>)}</div>
      {p.find ? <p className="vp-find"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>{p.find}</p> : null}
      {p.know ? <p className="vp-find"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v4h1" /></svg>{p.know}</p> : null}
      {p.awards ? (
        <div className="vp-awards" aria-label={`Awards for ${name}`}>
          <ul>{p.awards.list.map((a) => <li key={a}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" /></svg>{a}</li>)}</ul>
          <p>{p.awards.by}</p>
        </div>
      ) : null}
      {now ? <div className="vp-now"><b>{now.label}</b><span>{now.t}</span></div> : null}
      <section aria-labelledby="h-table">
        <h2 id="h-table" className="dsec-h">On the table</h2>
        <ul className="vp-rail">
          {p.table.map((d) => {
            const im = d.img ? IMAGES[d.img] : undefined;
            return (
              <li key={d.n} className="vp-dish">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {im ? <img src={im.u} alt={im.t} loading="lazy" width={480} height={600} /> : null}
                <strong>{d.n}</strong><span>{d.d}</span>
              </li>
            );
          })}
        </ul>
        {p.also?.length ? (
          <ul className="ios-group vp-also">
            {p.also.map((d) => <li key={d.n}><div className="ios-row"><span className="ios-row-t"><strong>{d.n}</strong><span>{d.d}</span></span></div></li>)}
          </ul>
        ) : null}
      </section>
      <p className="ios-foot">{p.from}</p>
    </div>
  );
}
