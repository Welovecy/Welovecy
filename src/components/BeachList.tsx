import "@/app/beaches/beaches.css";
import Link from "next/link";
import { KindIcon } from "./KindIcon";
import type { BeachRow } from "@/lib/beachLists";

/** A beach list in the app style: one grouped card per area, a photo or icon, and plain capsules. */
export function BeachGroups({ groups, showKids }: { groups: { d: string; name: string; rows: BeachRow[] }[]; showKids?: boolean }) {
  return (
    <>
      {groups.map((g) => (
        <section key={g.d} className="ios-sec" aria-labelledby={`bl-${g.d}`}>
          <h2 id={`bl-${g.d}`} className="ios-h">{g.name} · {g.rows.length}</h2>
          <ul className="ios-group has-icons">
            {g.rows.map((r) => (
              <li key={r.i} id={r.i}>
                <Link prefetch={false} className="ios-row press" href={r.href}>
                  {r.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="bl-thumb" src={r.img} alt="" width={56} height={56} loading="lazy" decoding="async" />
                  ) : <span className="bl-ico" aria-hidden="true"><KindIcon k="beach" size={32} /></span>}
                  <span className="ios-row-t">
                    <strong>{r.n}</strong>
                    <span>{r.sub}</span>
                    {r.caps.length || showKids ? (
                      <span className="bl-caps">
                        {r.caps.map((c) => <span key={c} className="capsule">{c}</span>)}
                        {showKids ? <span className="capsule gold">{r.kids}</span> : null}
                      </span>
                    ) : null}
                  </span>
                  <span className="ios-chev" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** Links between the beach lists, so each page leads to the others. */
export function BeachListLinks({ here, areas }: { here: string; areas: { d: string; name: string }[] }) {
  const all: [string, string][] = [["/beaches", "All beaches"], ["/beaches/blue-flag", "Blue Flag"], ["/beaches/for-families", "For families"], ...areas.map((a) => [`/beaches/${a.d}`, a.name] as [string, string])];
  return (
    <nav className="bl-links" aria-label="Beach lists">
      {all.map(([h, l]) => <Link key={h} href={h} className="chip press" aria-current={h === here ? "page" : undefined}>{l}</Link>)}
    </nav>
  );
}
