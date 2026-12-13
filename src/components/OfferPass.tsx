"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { track } from "@vercel/analytics";
import { checkHref, cyClock, offerState, passCode, untilText, whenText, type Offer, type OfferState } from "@/lib/offers";

const SAY: Record<OfferState, [string, string]> = {
  now: ["Valid now", "ok"], later: ["Valid later today", "wait"], notToday: ["Not on right now", "no"], soon: ["Starts soon", "wait"], ended: ["This offer has ended", "no"],
};

/** The guest's pass: small, quiet, one QR code for today. Shown at the table; the restaurant scans it with any phone camera. */
export function OfferPass({ offer, name, area, listing }: { offer: Offer; name: string; area: string; listing: string }) {
  const [svg, setSvg] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const t = new Date(); setNow(t);
    const url = location.origin + checkHref(offer.id, cyClock(t).day);
    QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#16181d", light: "#ffffff" } }).then(setSvg).catch(() => {});
    try { track("Offer pass", { offer: offer.id }); } catch {}
    const i = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(i);
  }, [offer.id]);
  const st = now ? offerState(offer, now) : null;
  const day = now ? cyClock(now).day : "";
  return (
    <div className="wp">
      <p className="wp-brand">We Love Cyprus <span>offer</span></p>
      <h1>{offer.title}</h1>
      <p className="wp-at">{name} · {area}</p>
      <div className="wp-qr" aria-label="Your pass. The restaurant scans this code.">{svg ? <span dangerouslySetInnerHTML={{ __html: svg }} /> : null}</div>
      <p className={`wp-state is-${st ? SAY[st][1] : "wait"}`} role="status">{st ? SAY[st][0] : " "}</p>
      <p className="wp-code">{day ? <>Code <b>{passCode(offer.id, day)}</b> · {new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</> : " "}</p>
      <dl className="wp-facts">
        <div><dt>When</dt><dd>{whenText(offer)}</dd></div>
        <div><dt>What</dt><dd>{offer.what}</dd></div>
        <div><dt>Ends</dt><dd>{untilText(offer).replace("Until ", "")}</dd></div>
      </dl>
      <p className="wp-how">Show this to your server before you order. They scan it, and the offer comes off your bill. Set by the restaurant, which has the final word.</p>
      {offer.sample ? <p className="wp-sample">Sample for preview. Not a real offer.</p> : null}
      <Link className="btn btn-ghost" href={listing}>About {name}</Link>
    </div>
  );
}

/** What the restaurant sees after scanning: one clear answer, the terms, and one button. */
export function OfferCheck({ offer, name }: { offer: Offer; name: string }) {
  const [r, setR] = useState<{ st: OfferState; ok: boolean; stale: boolean } | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search), now = new Date(), day = cyClock(now).day;
    const stale = q.get("d") !== day, good = q.get("c") === passCode(offer.id, q.get("d") ?? "");
    const st = offerState(offer, now);
    setR({ st, stale, ok: good && !stale && st === "now" });
    try { track("Offer checked", { offer: offer.id, result: !good ? "bad code" : stale ? "old pass" : st }); } catch {}
  }, [offer]);
  const apply = () => { setDone(true); try { track("Offer redeemed", { offer: offer.id }); } catch {} };
  const head = !r ? " " : r.ok ? "Valid now" : r.stale ? "This pass is from another day" : r.st === "now" ? "This code does not match" : SAY[r.st][0];
  return (
    <div className={`wp wp-check${r ? (r.ok ? " is-ok" : " is-no") : ""}`}>
      <p className="wp-brand">We Love Cyprus <span>offer check</span></p>
      <p className="wp-verdict" role="status">{r?.ok ? <i aria-hidden="true">✓</i> : r ? <i aria-hidden="true">!</i> : null}{head}</p>
      <h1>{offer.title}</h1>
      <p className="wp-at">{name}</p>
      <dl className="wp-facts">
        <div><dt>When</dt><dd>{whenText(offer)}</dd></div>
        <div><dt>What</dt><dd>{offer.what}</dd></div>
        <div><dt>Ends</dt><dd>{untilText(offer).replace("Until ", "")}</dd></div>
      </dl>
      {r?.ok ? (done ? <p className="wp-done">Recorded. Thank you.</p> : <button type="button" className="btn btn-primary press" onClick={apply}>Discount applied</button>) : r ? <p className="wp-how">{r.stale ? "Ask the guest to open today's pass on their phone." : "The offer is not running at this moment, so there is nothing to apply."}</p> : null}
      <p className="wp-how">This is your own offer, as you gave it to We Love Cyprus. To change or stop it, write to business@welovecy.com.</p>
      {offer.sample ? <p className="wp-sample">Sample for preview. Not a real offer.</p> : null}
    </div>
  );
}

/** On the restaurant's own page: the offer, when it runs, and the pass. */
export function OfferRow({ offers }: { offers: Offer[] }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const live = offers.filter((o) => !now || offerState(o, now) !== "ended");
  if (!live.length) return null;
  return (
    <div className="offer-rows">
      {live.map((o) => {
        const st = now ? offerState(o, now) : null;
        return (
          <Link key={o.id} prefetch={false} className="offer-row press" href={`/pass/${o.id}`}>
            <span className="offer-tag">We Love Cyprus offer{st === "now" ? <em>On now</em> : null}</span>
            <strong>{o.title}</strong>
            <span>{whenText(o)} · {untilText(o)}</span>
            <b>Show my pass <i aria-hidden="true">›</i></b>
          </Link>
        );
      })}
    </div>
  );
}
