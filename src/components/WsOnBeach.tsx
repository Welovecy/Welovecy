import Link from "next/link";
import { KindIcon } from "@/components/KindIcon";
import { centresOnBeach } from "@/lib/watersports";

/** The water sports centres on a beach, on the beach's own page. Each row opens that centre on /water-sports. */
export function WsOnBeach({ id }: { id: string }) {
  const list = centresOnBeach(id);
  if (!list.length) return null;
  return (
    <section className="ios-sec ws-beach" aria-labelledby="h-ws">
      <h2 id="h-ws" className="ios-h">Water sports on this beach</h2>
      <ul className="ios-group has-icons">
        {list.map((c) => (
          <li key={c.i}>
            <Link prefetch={false} className="ios-row" href={`/water-sports#${c.i}`}>
              <KindIcon k="activity" size={40} v="waves" />
              <span className="ios-row-t"><strong>{c.n}</strong><span>{c.acts?.length ? c.acts.slice(0, 3).join(", ") : "Call to ask what's running"}</span></span>
              <span className="ios-chev" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="ios-foot">Members of the Cyprus Water Sports Association, as it lists them.</p>
    </section>
  );
}
