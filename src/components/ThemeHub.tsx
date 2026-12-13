import Link from "next/link";
import { KindIcon, type IconV } from "@/components/KindIcon";
import { getDest, listingHref } from "@/lib/data";
import type { Poi } from "@/lib/types";

/** One iOS-style group of themed records (adventure, riding, spa days), each with its glyph, town and first chips. */
export function ThemeGroup({ id, title, list, v, foot, near }: { id: string; title: string; list: Poi[]; v: IconV; foot?: string; near?: [number, number] }) {
  if (!list.length) return null;
  return (
    <section className="ios-sec" aria-labelledby={`h-${id}`} data-near={near ? near.join(",") : undefined}>
      <h2 id={`h-${id}`} className="ios-h">{title}</h2>
      <ul className="ios-group has-icons">
        {list.map((r) => (
          <li key={r.i}>
            <Link prefetch={false} className="ios-row" href={listingHref(r.i)}>
              <KindIcon k="activity" size={40} v={v} />
              <span className="ios-row-t"><strong>{r.n}</strong><span>{[r.tw, ...(r.chips?.length ? r.chips.slice(0, 2) : [r.cat])].filter(Boolean).join(" · ")}</span></span>
              <span className="ios-chev" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
      {foot ? <p className="ios-foot">{foot}</p> : null}
    </section>
  );
}

// West to east, the way most visitors move along the coast.
const ORDER = ["akamas", "paphos", "limassol", "troodos", "larnaca", "nicosia", "ayianapa", "protaras"];

/** Records grouped by area, west to east. */
export function byArea(list: Poi[]): { id: string; name: string; list: Poi[] }[] {
  const m = new Map<string, Poi[]>();
  for (const r of list) m.set(r.d, [...(m.get(r.d) ?? []), r]);
  return [...m.entries()]
    .sort(([a], [b]) => ((ORDER.indexOf(a) + 99) % 99) - ((ORDER.indexOf(b) + 99) % 99))
    .map(([id, l]) => ({ id, name: getDest(id)?.name ?? id, list: l }));
}
