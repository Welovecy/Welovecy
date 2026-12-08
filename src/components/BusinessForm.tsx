"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { BIZ, BIZ_KINDS, BIZ_ROLES, BIZ_STATUS } from "@/lib/business";
import { norm } from "@/lib/text";

interface Entry { t: string; n: string; s: string; h: string; q?: string }
interface Pic { id: string; file: File; url: string }

/** Resize in the browser and save again as JPEG: smaller uploads, and the camera's location data is left behind. */
async function toJpeg(file: File, max = 2048): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  for (const q of [0.85, 0.75, 0.6]) {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));
    if (b && b.size <= BIZ.bytes) return b;
  }
  throw new Error("too big");
}

const STEPS = ["Find it", "The details", "Send"] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const t = (name: string, data?: Record<string, string>) => { try { track(name, data); } catch {} };

/**
 * Three short steps for a business owner. First we look for the business on the site, because most licensed
 * places are already here from the official registers: then it is an update to that page, not a second page.
 */
export function BusinessForm() {
  const [step, setStep] = useState(0);
  const [index, setIndex] = useState<Entry[] | null>(null);
  const [q, setQ] = useState("");
  const [mine, setMine] = useState<Entry | null>(null);
  const [mode, setMode] = useState<"claim" | "new" | null>(null);
  const [f, setF] = useState({ name: "", kind: "", area: "", phone: "", web: "", reviews: "", status: "", reg: "", hours: "", about: "", cname: "", role: "Owner", email: "", cphone: "", fax: "" });
  const [pics, setPics] = useState<Pic[]>([]);
  const [featured, setFeatured] = useState(false);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const [progress, setProgress] = useState("");
  const [mounted, setMounted] = useState(false);
  const started = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => () => { pics.forEach((p) => URL.revokeObjectURL(p.url)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // every listing on the site, so we can show an owner the page they already have
  useEffect(() => {
    let live = true;
    fetch("/search-index.json").then((r) => (r.ok ? r.json() : [])).then((list: Entry[]) => {
      if (!live) return;
      const biz = list.filter((e) => e.h.startsWith("/listing/") && e.t !== "s" && e.t !== "g" && e.t !== "a");
      for (const e of biz) e.q ||= norm(`${e.n} ${e.s}`);
      setIndex(biz);
      // arriving from a listing ("Run this business?") opens on that page
      const id = new URLSearchParams(location.search).get("id");
      const hit = id ? biz.find((e) => e.h === `/listing/${encodeURIComponent(id)}` || e.h === `/listing/${id}`) : undefined;
      if (hit) { setMine(hit); setMode("claim"); setF((x) => ({ ...x, name: hit.n })); setStep(1); }
    }).catch(() => { if (live) setIndex([]); });
    return () => { live = false; };
  }, []);

  // the thank-you replaces the form half way down the page: bring it into view
  useEffect(() => { if (state === "done") document.querySelector(".cf2-done")?.scrollIntoView({ block: "center" }); }, [state]);
  const start = () => { if (!started.current) { started.current = true; t("Business start"); } };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { start(); setF((x) => ({ ...x, [k]: e.target.value })); };
  const nq = norm(q);
  const hits = useMemo(() => {
    if (!index || nq.length < 3) return [];
    const words = nq.split(" ");
    return index.filter((e) => words.every((w) => e.q!.includes(w))).sort((a, b) => (a.q!.startsWith(nq) ? 0 : 1) - (b.q!.startsWith(nq) ? 0 : 1) || a.n.localeCompare(b.n)).slice(0, 8);
  }, [index, nq]);

  const choose = (e: Entry) => { start(); setMine(e); setMode("claim"); setF((x) => ({ ...x, name: e.n })); setErr(""); setStep(1); top.current?.scrollIntoView({ block: "start" }); t("Business found", { how: "claim" }); };
  const fresh = () => { start(); setMine(null); setMode("new"); setF((x) => ({ ...x, name: x.name || q.trim().slice(0, BIZ.name) })); setErr(""); setStep(1); top.current?.scrollIntoView({ block: "start" }); t("Business found", { how: "new" }); };

  const add = (files: FileList | null) => {
    if (!files) return;
    const room = BIZ.photos - pics.length;
    const next = Array.from(files).filter((x) => x.type.startsWith("image/") || /\.(heic|heif)$/i.test(x.name)).slice(0, room).map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }));
    setErr(files.length > room ? `Up to ${BIZ.photos} photos for now.` : "");
    setPics((p) => [...p, ...next]);
  };
  const remove = (id: string) => setPics((p) => { const x = p.find((y) => y.id === id); if (x) URL.revokeObjectURL(x.url); return p.filter((y) => y.id !== id); });

  const next = async () => {
    setErr("");
    if (step === 0) { setErr("Type the name of your business, then pick it or tap “It isn't here yet”."); return; }
    if (step === 1) {
      if (!f.name.trim()) { setErr("Please tell us the name of the business."); return; }
      if (mode === "new" && !f.area.trim()) { setErr("Please tell us the town or area."); return; }
      if (mode === "new" && !f.kind) { setErr("Please choose what the business does."); return; }
      if (mode === "claim" && !f.about.trim() && !f.hours.trim() && !f.phone.trim() && !f.web.trim() && !f.reviews.trim() && !pics.length) { setErr("Tell us what to change or add: a line, your hours, a link or a photo."); return; }
      setStep(2); top.current?.scrollIntoView({ block: "start" }); return;
    }
    if (!f.cname.trim() || !EMAIL.test(f.email.trim())) { setErr("Please add your name and an email we can reply to."); return; }
    if (!consent) { setErr("Please tick the box to say you speak for this business."); return; }
    setState("sending");
    const sid = crypto.randomUUID();
    try {
      for (let i = 0; i < pics.length; i++) {
        setProgress(`Sending photo ${i + 1} of ${pics.length}`);
        let jpg: Blob;
        try { jpg = await toJpeg(pics[i].file); } catch { throw new Error(`We couldn't read photo ${i + 1}. Try a different one.`); }
        const body = new FormData();
        body.set("sid", sid); body.set("n", String(i + 1)); body.set("file", jpg, `${i + 1}.jpg`);
        const r = await fetch("/api/business/photo", { method: "POST", body });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Upload didn't go through. Please try again.");
      }
      setProgress("Nearly there");
      const r = await fetch("/api/business", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sid, mode, listing: mine ? decodeURIComponent(mine.h.replace("/listing/", "")) : undefined, listingName: mine?.n,
          name: f.name, kind: f.kind, area: f.area, phone: f.phone, web: f.web, reviews: f.reviews, status: f.status, reg: f.reg, hours: f.hours, about: f.about,
          featured, photos: pics.length, consent, fax: f.fax, contact: { name: f.cname, role: f.role, email: f.email, phone: f.cphone },
        }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "That didn't go through. Please try again.");
      setState("done");
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <div className="cf2-done" role="status">
        <div className="cf2-tick" aria-hidden="true">✓</div>
        <h2 className="ios-big">Thank you, {f.cname.trim().split(/\s+/)[0]}.</h2>
        <p>{mode === "claim" ? `Your update for ${f.name} is with us.` : `${f.name} is with us.`} A person checks every one before anything changes on the site, usually within a few days, and we&apos;ll email you when it&apos;s done.</p>
        <p className="muted">{mode === "claim" ? "To be sure it's really you, we may confirm using the phone number or email on the official register." : "Nothing is public until then."}</p>
        {mine ? <p><Link className="pill-btn ghost" href={mine.h}>Back to your page</Link></p> : null}
      </div>
    );
  }

  return (
    <div className="cf2 bf" ref={top}>
      <div className="cf2-steps" aria-label={`Step ${step + 1} of 3: ${STEPS[step]}`}>
        <div className="cf2-bar"><span style={{ transform: `scaleX(${(step + 1) / 3})` }} /></div>
        <ol>{STEPS.map((s, i) => <li key={s} className={i === step ? "on" : i < step ? "done" : ""}>{s}</li>)}</ol>
      </div>

      {step === 0 ? (
        <div className="ios">
          <section className="ios-sec">
            <h2 className="ios-h">First, let&apos;s see if you&apos;re already here</h2>
            <div className="ios-group cf2-form">
              <label className="cf2-field"><span>Name</span><input value={q} onChange={(e) => { start(); setQ(e.target.value); }} maxLength={BIZ.name} placeholder="Your business name" autoComplete="off" enterKeyHint="search" /></label>
            </div>
            <p className="ios-foot">Licensed hotels, apartments, restaurants, bars and many more are on the site already, from the official registers.</p>
          </section>
          {nq.length >= 3 ? (
            <section className="ios-sec" aria-live="polite">
              <h2 className="ios-h">{!index ? "Looking" : hits.length ? "Is one of these yours?" : "We don't have that name yet"}</h2>
              {hits.length ? (
                <ul className="ios-group">
                  {hits.map((e) => (
                    <li key={e.h}><button type="button" className="ios-row press bf-hit" onClick={() => choose(e)}><span className="ios-row-t"><strong>{e.n}</strong><span>{e.s}</span></span><span className="bf-mine">This is mine</span></button></li>
                  ))}
                </ul>
              ) : null}
              <button type="button" className="pill-btn ghost press bf-new" onClick={fresh}>{hits.length ? "None of these: add my business" : "Add my business"}</button>
            </section>
          ) : null}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="ios">
          {mine ? (
            <section className="ios-sec">
              <h2 className="ios-h">Your page</h2>
              <div className="ios-group"><Link className="ios-row" href={mine.h} target="_blank"><span className="ios-row-t"><strong>{mine.n}</strong><span>{mine.s} · see it as visitors do</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></div>
              <p className="ios-foot">It&apos;s already on the site. Tell us what to fix or add, and send photos if you like. Fill in only what you want changed.</p>
            </section>
          ) : (
            <section className="ios-sec">
              <h2 className="ios-h">Your business</h2>
              <div className="ios-group cf2-form">
                <label className="cf2-field"><span>Name</span><input value={f.name} onChange={set("name")} maxLength={BIZ.name} placeholder="As customers know it" required /></label>
                <label className="cf2-field"><span>What</span><select value={f.kind} onChange={set("kind")} required><option value="">Choose one</option>{BIZ_KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
                <label className="cf2-field"><span>Area</span><input value={f.area} onChange={set("area")} maxLength={BIZ.short} placeholder="Town or village" required /></label>
                <label className="cf2-field"><span>Set up as</span><select value={f.status} onChange={set("status")}><option value="">Choose one</option>{BIZ_STATUS.map((k) => <option key={k}>{k}</option>)}</select></label>
                <label className="cf2-field"><span>Number</span><input value={f.reg} onChange={set("reg")} maxLength={BIZ.short} placeholder="Company or licence no. (optional)" /></label>
              </div>
              <p className="ios-foot">If your work needs a licence in Cyprus (rooms, food, boats, water sports, guiding, taxis), add the number. It helps us check you quickly.</p>
            </section>
          )}
          <section className="ios-sec">
            <h2 className="ios-h">{mine ? "What should change" : "For your page"}</h2>
            <div className="ios-group cf2-form">
              <label className="cf2-field bf-area"><span>{mine ? "Changes" : "About"}</span><textarea value={f.about} onChange={set("about")} maxLength={BIZ.text} rows={4} placeholder={mine ? "What's wrong or missing on your page?" : "What you offer, in a few plain lines"} /></label>
              <label className="cf2-field"><span>Hours</span><input value={f.hours} onChange={set("hours")} maxLength={200} placeholder="Mon to Sat 9 to 6 (optional)" /></label>
              <label className="cf2-field"><span>Phone</span><input value={f.phone} onChange={set("phone")} maxLength={BIZ.phone} inputMode="tel" autoComplete="tel" placeholder="The one customers call" /></label>
              <label className="cf2-field"><span>Website</span><input value={f.web} onChange={set("web")} maxLength={BIZ.link} inputMode="url" autoCapitalize="none" placeholder="Or your Facebook or Instagram page" /></label>
              <label className="cf2-field"><span>Reviews</span><input value={f.reviews} onChange={set("reviews")} maxLength={BIZ.link} inputMode="url" autoCapitalize="none" placeholder="Link to your Google or Tripadvisor page" /></label>
            </div>
            <p className="ios-foot">We link to your reviews page. We never copy stars or quotes, and we don&apos;t show prices.</p>
          </section>
          <section className="ios-sec">
            <h2 className="ios-h">Photos · {pics.length} of {BIZ.photos}</h2>
            <ul className="cf2-grid">
              {pics.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className="press" onClick={() => remove(p.id)} aria-label={`Remove photo ${i + 1}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" />
                    <span className="cf2-badge">Remove</span>
                  </button>
                </li>
              ))}
              {pics.length < BIZ.photos ? (
                <li><label className="cf2-add press"><span aria-hidden="true">+</span>{pics.length ? "Add" : "Add photos"}<input type="file" accept="image/*" multiple onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></label></li>
              ) : null}
            </ul>
            <p className="ios-foot">Only photos you own or have the right to share. Optional.</p>
          </section>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="ios">
          <section className="ios-sec">
            <h2 className="ios-h">You</h2>
            <div className="ios-group cf2-form">
              <label className="cf2-field"><span>Your name</span><input value={f.cname} onChange={set("cname")} maxLength={BIZ.short} autoComplete="name" required /></label>
              <label className="cf2-field"><span>Your role</span><select value={f.role} onChange={set("role")}>{BIZ_ROLES.map((k) => <option key={k}>{k}</option>)}</select></label>
              <label className="cf2-field"><span>Email</span><input type="email" inputMode="email" value={f.email} onChange={set("email")} maxLength={BIZ.email} autoComplete="email" placeholder="Private, never shown" required /></label>
              <label className="cf2-field"><span>Mobile</span><input value={f.cphone} onChange={set("cphone")} maxLength={BIZ.phone} inputMode="tel" placeholder="Private (optional)" /></label>
            </div>
            <label className="cf-hp" aria-hidden="true">Fax<input tabIndex={-1} autoComplete="off" value={f.fax} onChange={set("fax")} /></label>
            <p className="ios-foot">Only so we can reply and check it&apos;s really you. Your own details are never shown on the site.</p>
          </section>
          <section className="ios-sec">
            <h2 className="ios-h">Sending</h2>
            <div className="ios-group"><div className="ios-row"><span className="ios-row-t"><strong>{f.name}</strong><span>{mine ? "An update to your page" : [f.kind, f.area].filter(Boolean).join(" · ")}{pics.length ? ` · ${pics.length} photo${pics.length === 1 ? "" : "s"}` : ""}</span></span></div></div>
          </section>
          <label className="cf-consent ios-card">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span>Tell me about being featured. A basic page is free and stays free; featured spots are always marked as advertising.</span>
          </label>
          <label className="cf-consent ios-card">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I run this business or speak for it, what I&apos;ve written is true, and any photos are mine to share. We Love Cyprus may show them on welovecy.com. <a href="/privacy#business" target="_blank">How we use this</a>.</span>
          </label>
        </div>
      ) : null}

      {err ? <p className="cf-err" role="alert">{err}</p> : null}
      {mounted && step > 0 ? createPortal(<div className="cf2-dock">
        <button type="button" className="pill-btn ghost press" onClick={() => { setErr(""); setStep(step - 1); }} disabled={state === "sending"}>Back</button>
        <button type="button" className="pill-btn press cf2-next" onClick={next} disabled={state === "sending"}>{state === "sending" ? progress || "Sending" : step < 2 ? "Next" : mine ? "Send my update" : "Send for checking"}</button>
      </div>, document.body) : null}
    </div>
  );
}
