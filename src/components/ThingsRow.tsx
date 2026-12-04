import Link from "next/link";
import { KindIcon, type IconV } from "./KindIcon";
import { ThingsHint } from "./ThingsHint";

/** The themed guides, in the order a trip tends to go: out on the water, active days, slow days, then the rainy-day and after-dark ones. */
export const THINGS: { v: IconV | "wine"; label: string; line: string; href: string }[] = [
  { v: "boats", label: "Boat trips", line: "Every harbour", href: "/boat-trips" },
  { v: "adventure", label: "Adventure", line: "Ropes and ziplines", href: "/adventure" },
  { v: "riding", label: "Horse riding", line: "Lessons and trails", href: "/horse-riding" },
  { v: "golf", label: "Golf", line: "Five courses", href: "/golf" },
  { v: "wine", label: "Wine routes", line: "Seven routes", href: "/wine" },
  { v: "maker", label: "Made in the village", line: "Halloumi, clay, lace", href: "/makers" },
  { v: "wellness", label: "Spa days", line: "Spas and day passes", href: "/spa-days" },
  { v: "family", label: "Indoor fun", line: "Rain or heat", href: "/indoor-fun" },
  { v: "stars", label: "Stargazing", line: "Domes and telescopes", href: "/stargazing" },
];

/** One swipeable row of guide tiles (a grid on wide screens). Taps are counted as "Things tap". */
export function ThingsRow({ id = "things", title = "Things to do", where }: { id?: string; title?: string; where: string }) {
  return (
    <section className="th-sec" aria-labelledby={`h-${id}`}>
      <div className="ex-sec-head th-head"><h2 id={`h-${id}`}>{title}</h2><Link prefetch={false} href="/things">See all</Link></div>
      <ul className="th-row" id={`${id}-row`}>
        {THINGS.map((t, i) => (
          <li key={t.href} style={{ ["--i" as string]: i }}>
            <Link prefetch={false} href={t.href} className="th-tile" data-ev="Things tap" data-ev-target={`${where}: ${t.label}`}>
              <KindIcon k="activity" size={56} v={t.v} />
              <b>{t.label}</b>
              <span className="th-line">{t.line}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ThingsHint id={`${id}-row`} />
    </section>
  );
}
