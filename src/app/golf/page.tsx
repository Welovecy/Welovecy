import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { KindIcon } from "@/components/KindIcon";
import { GOLF_LIST, getBusiness, listingHref } from "@/lib/data";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Golf in Cyprus: courses and driving ranges",
  description: "Five championship courses around Paphos and Limassol, and driving ranges where beginners are welcome. Holes, par, designers and how to book, from Visit Cyprus and the clubs.",
  alternates: { canonical: "/golf" },
  openGraph: ogMeta("/golf"),
};

// Hotels we list that sit on or next to a course.
const STAYS = [["cy-02905", "On the Aphrodite Hills course"], ["cy-02787", "Home of The Range"]] as const;

export default function Golf() {
  const courses = GOLF_LIST.filter((r) => r.cat === "Golf course");
  const ranges = GOLF_LIST.filter((r) => r.cat !== "Golf course");
  const row = (r: (typeof GOLF_LIST)[number]) => (
    <li key={r.i}>
      <Link prefetch={false} className="ios-row" href={listingHref(r.i)}>
        <KindIcon k="activity" size={40} golf />
        <span className="ios-row-t"><strong>{r.n}</strong><span>{[r.tw, ...(r.chips ?? []).slice(0, 2)].filter(Boolean).join(" · ")}</span></span>
        <span className="ios-chev" aria-hidden="true">›</span>
      </Link>
    </li>
  );
  return (
    <>
      <AppHead title="Golf" sub="Courses and ranges in Cyprus" crumbs={[["Home", "/"], ["Golf", "/golf"]]} />
      <div className="wrap ios ios-col golfp">
        <p className="ios-lead">Five championship courses around Paphos and Limassol, each with its own designer and character. Book your tee time ahead on the club&apos;s website.</p>
        <section className="ios-sec" aria-labelledby="h-courses">
          <h2 id="h-courses" className="ios-h">Courses</h2>
          <ul className="ios-group has-icons">{courses.map(row)}</ul>
        </section>
        <section className="ios-sec" aria-labelledby="h-ranges">
          <h2 id="h-ranges" className="ios-h">Try it first</h2>
          <ul className="ios-group has-icons">{ranges.map(row)}</ul>
          <p className="ios-foot">Never played? Limassol Greens lends clubs free at its range, and The Range at Cap St Georges welcomes beginners.</p>
        </section>
        <section className="ios-sec" aria-labelledby="h-stay">
          <h2 id="h-stay" className="ios-h">Stay on the course</h2>
          <ul className="ios-group">
            {STAYS.map(([id, line]) => {
              const b = getBusiness(id);
              return b ? <li key={id}><Link prefetch={false} className="ios-row" href={listingHref(id)}><span className="ios-row-t"><strong>{b.n}</strong><span>{line}</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li> : null;
            })}
          </ul>
        </section>
        <p className="ios-foot">From Visit Cyprus and each club&apos;s own pages, checked 3 December 2026. We don&apos;t list green fees: they change by season, so check when you book.</p>
      </div>
    </>
  );
}
