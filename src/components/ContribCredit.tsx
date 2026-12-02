import Link from "next/link";
import { contributionsFor, contributorHref } from "@/lib/contributors";
import { photoFor } from "@/lib/data";

/** Photos of this place from Founding Contributors, each with their name and face, linking to their profile. */
export function ContribPhotos({ keys, name }: { keys: string[]; name: string }) {
  // the page's main photo already shows (with its credit) at the top, so don't repeat it here
  const lead = new Set(keys.map((k) => (k ? photoFor(k)?.u : undefined)).filter(Boolean));
  const list = contributionsFor(...keys).filter(({ p }) => !lead.has(p.f)).slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="cc" aria-labelledby="h-cc">
      <h2 id="h-cc" className="cc-h">{name} by our contributors</h2>
      <ul className="cc-grid">
        {list.map(({ c, p }) => (
          <li key={p.f}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.f} alt={p.cap || `${name}, photo by ${c.name}`} width={p.w} height={p.h} loading="lazy" decoding="async" />
            {p.cap ? <p className="cc-cap">&ldquo;{p.cap}&rdquo;</p> : null}
            <Link prefetch={false} className="cc-by" href={contributorHref(c.slug)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.avatar} alt="" width={28} height={28} loading="lazy" />
              <span>Photo by <b>{c.name}</b> · Founding Contributor</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
