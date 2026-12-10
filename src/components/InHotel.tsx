import Link from "next/link";
import { photoFor, listingHref, poisIn } from "@/lib/data";
import { insideOf } from "@/lib/views";
import { Photo } from "./Photo";

/** "In this hotel": the spa and the venues inside the building, shown before anything down the road. */
export function InHotel({ hotelId, hotelName, place }: { hotelId: string; hotelName: string; place?: boolean }) {
  const venues = insideOf(hotelId).map((b) => ({
    i: b.i, n: b.n, ph: photoFor(`biz-${b.i}`), hrs: b.hrs as string | undefined,
    eyebrow: [b.fl, b.vt ? b.vt[0].toUpperCase() + b.vt.slice(1) : b.l].filter(Boolean).join(" · "),
    line: place ? `Inside ${hotelName}.` : `Inside ${hotelName}. No walk, just the lift.`,
  }));
  const pois = place ? [] : poisIn(hotelId).map((r) => ({
    i: r.i, n: r.n.replace(new RegExp(`,? ?${hotelName}( Hotel)?$`), ""), ph: photoFor(`poi-${r.i}`), hrs: undefined as string | undefined,
    eyebrow: r.cat ?? "In the hotel", line: r.desc ?? `Inside ${hotelName}.`,
  }));
  const list = [...venues, ...pois];
  if (!list.length) return null;
  return (
    <section className="wrap" aria-labelledby="h-in" style={{ paddingBottom: 8 }}>
      <h2 id="h-in" style={{ fontSize: 28, marginBottom: 16 }}>{place ? "Eat and drink here" : "In this hotel"}</h2>
      <div className="inhotel">
        {list.map((b) => (
          <Link key={b.i} href={listingHref(b.i)} className="inhotel-card">
            {b.ph ? <Photo photo={b.ph} label={b.n} tint="#2E6E8E" ratio="16/9" /> : null}
            <div className="inhotel-body">
              <p className="eyebrow">{b.eyebrow}</p>
              <h3>{b.n}</h3>
              <p className="muted small">{b.line}</p>
              {b.hrs ? <p className="small">{b.hrs}</p> : null}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
