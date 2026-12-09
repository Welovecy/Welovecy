"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import { CATEGORY_LABEL, REGION_LABEL, STATUS_LABEL, ago, isExpired, shareUrl, updateHref, type UpdateCard, type UpdateCategory, type UpdateRegion } from "@/lib/updatesMeta";

const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };

/** "3 h ago" once we're in the browser; the date before that, so the server and browser agree. */
export function When({ iso }: { iso: string }) {
  const [txt, setTxt] = useState(() => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Nicosia" }));
  useEffect(() => { setTxt(ago(iso)); }, [iso]);
  return <time dateTime={iso}>{txt}</time>;
}

export function StatusPill({ s }: { s: UpdateCard["status"] }) {
  return <span className={`up-status is-${s}`}>{STATUS_LABEL[s]}</span>;
}

/** One card: photo, or a calm coloured tile by category when we have no photo we may use. */
export function UpdateTile({ u, compact }: { u: UpdateCard; compact?: boolean }) {
  return (
    <Link href={updateHref(u.slug)} className={`up-card${compact ? " is-compact" : ""}`} data-cat={u.category}>
      <span className="up-pic" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {u.image ? <img src={u.image} alt="" loading="lazy" decoding="async" /> : <span className="up-tile">{CATEGORY_LABEL[u.category]}</span>}
      </span>
      <span className="up-txt">
        <span className="up-meta"><StatusPill s={u.status} /><span>{CATEGORY_LABEL[u.category]}</span><span aria-hidden="true">·</span><When iso={u.updated} /></span>
        <b>{u.title}</b>
        {!compact ? <span className="up-sum">{u.summary}</span> : null}
      </span>
    </Link>
  );
}

/** The Island Updates list with topic and area filters. Items that end while the page is open drop out. */
export function UpdatesList({ items }: { items: UpdateCard[] }) {
  const [cat, setCat] = useState<UpdateCategory | "all">("all");
  const [area, setArea] = useState<UpdateRegion | "any">("any");
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); }, []);
  const cats = useMemo(() => [...new Set(items.map((u) => u.category))], [items]);
  const list = items.filter((u) => (!now || !isExpired(u, now)) && (cat === "all" || u.category === cat) && (area === "any" || u.regions.includes(area) || u.regions.includes("all")));
  return (
    <div className="up-list-wrap">
      <div className="ex-chips" role="group" aria-label="Topic">
        <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")}>All</button>
        {cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{CATEGORY_LABEL[c]}</button>)}
      </div>
      <label className="ex-area">
        <span>Area</span>
        <select value={area} onChange={(e) => setArea(e.target.value as UpdateRegion | "any")}>
          <option value="any">All of Cyprus</option>
          {Object.entries(REGION_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      {list.length ? <div className="up-list">{list.map((u) => <UpdateTile key={u.slug} u={u} />)}</div>
        : <p className="bnm-msg">Nothing new here right now. That&apos;s usually good news.</p>}
    </div>
  );
}

/** Share to the Facebook group (or anywhere): the phone's share sheet, Facebook, copy link, copy caption. */
export function ShareUpdate({ slug, title, caption }: { slug: string; title: string; caption: string }) {
  const [msg, setMsg] = useState("");
  const abs = () => `${location.origin}${updateHref(slug)}`;
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 1800); };
  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); flash(`${what} copied`); }
    catch { flash("Press and hold to copy"); }
  };
  const share = async () => {
    t("Update share", { slug, how: "sheet" });
    const url = shareUrl(abs(), "share");
    try { if (navigator.share) { await navigator.share({ title, text: caption, url }); return; } } catch { return; }
    copy(url, "Link");
  };
  return (
    <div className="up-share">
      <button type="button" className="btn btn-primary" onClick={share}>Share</button>
      <button type="button" className="btn btn-ghost" onClick={() => {
        t("Update share", { slug, how: "facebook" });
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl(abs()))}`, "_blank", "noopener,noreferrer,width=640,height=560");
      }}>Facebook</button>
      <button type="button" className="btn btn-ghost" onClick={() => { t("Update share", { slug, how: "link" }); copy(shareUrl(abs()), "Link"); }}>Copy link</button>
      {caption ? <button type="button" className="btn btn-ghost" onClick={() => { t("Update share", { slug, how: "caption" }); copy(`${caption}\n\n${shareUrl(abs())}`, "Caption and link"); }}>Copy post</button> : null}
      <span className="up-share-msg" role="status" aria-live="polite">{msg}</span>
    </div>
  );
}

const WIDE = /^\/($|explore|updates|today|weather|buses|search|around|winter|this-weekend|el($|\/))/;
const REGION_PATHS: Record<string, string[]> = { famagusta: ["ayianapa", "protaras", "famagusta"], paphos: ["paphos", "akamas"] };

/** A thin line across the site while an official warning is in force; it goes by itself when the warning ends. */
export function WarningBar({ items }: { items: UpdateCard[] }) {
  // drawn from the build so it never pops in; only taken away if it ends while the page is open
  const [live, setLive] = useState<UpdateCard[]>(() => items.filter((u) => u.warning));
  useEffect(() => { setLive(items.filter((u) => u.warning && !isExpired(u))); }, [items]);
  const path = usePathname();
  // an island-wide warning shows everywhere; a regional one on the pages about the whole island and on that region's own pages
  const u = live.find((x) => x.regions.includes("all") || WIDE.test(path) || x.regions.some((r) => (REGION_PATHS[r] ?? [r]).some((id) => path.includes(`/${id}`))));
  if (!u) return null;
  const until = u.expires ? Date.parse(u.expires) : 0;
  return (
    <>
      <div className="up-warnbar" role="status" data-until={until || undefined}>
        <Link href={updateHref(u.slug)}><b>Warning</b> {u.title}<span aria-hidden="true"> ›</span></Link>
      </div>
      {/* hides a warning that has ended since the page was built, before the first paint, so nothing jumps */}
      {until ? <script dangerouslySetInnerHTML={{ __html: "(function(e){if(e&&Date.now()>Number(e.dataset.until))e.style.display='none'})(document.currentScript&&document.currentScript.previousElementSibling)" }} /> : null}
    </>
  );
}
