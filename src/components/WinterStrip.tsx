import Link from "next/link";
import { photoFor } from "@/lib/data";
import { cyToday } from "@/lib/events";
import { datedWinter, WINTER_SEASON } from "@/lib/winter";

const card = (u?: string) => (u && /\/\d+px-/.test(u) ? u.replace(/\/\d+px-/, "/960px-") : u);
const short = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Homepage card for the winter page. Shows from mid November to the end of the season, with the next two things on. */
export function WinterStrip() {
  const today = cyToday();
  if (today < "2026-11-15" || today > WINTER_SEASON[1]) return null;
  const next = datedWinter().filter((x) => x.end >= today).slice(0, 2);
  const ph = photoFor("place-kakopetria");
  return (
    <Link href="/winter" className="wstrip">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {ph ? <img src={card(ph.u)} alt="" loading="lazy" decoding="async" /> : null}
      <span className="wstrip-in">
        <span className="wstrip-eye">December to March</span>
        <b>This winter</b>
        <span className="wstrip-line">Christmas villages, snow on Troodos and what to do when it rains</span>
        {next.length ? (
          <span className="wstrip-next">
            {next.map((x) => <span key={x.key}><i>{x.start <= today ? "Now" : short(x.start)}</i><em>{x.n}</em></span>)}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
