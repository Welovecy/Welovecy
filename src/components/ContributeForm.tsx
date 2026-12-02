"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "@vercel/analytics";
import { LIMITS, displayName } from "@/lib/contributorLimits";

export interface PlaceOpt { k: string; n: string; t: string }
interface Pic { id: string; file: File; url: string; where: string; at: string; cap: string }

/**
 * Resize in the browser and save again as JPEG: smaller uploads, and the camera's
 * location data (EXIF GPS) is left behind, so nobody's home can be found from a photo.
 */
async function toJpeg(file: File, max = 2048): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  for (const q of [0.85, 0.75, 0.6]) {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q));
    if (b && b.size <= LIMITS.bytes) return b;
  }
  throw new Error("too big");
}

const STEPS = ["About you", "Your photos", "Send"] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Three short steps, like a sign-up in an iPhone app: about you, your photos, send. */
export function ContributeForm({ places, spots }: { places: PlaceOpt[]; spots: number }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: "", area: "", bio: "", email: "", ig: "", website: "" });
  const [pics, setPics] = useState<Pic[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [cover, setCover] = useState<string | null>(null);
  const [face, setFace] = useState<{ file: File; url: string } | null>(null);
  const [avatar, setAvatar] = useState<"own" | string | null>(null);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const [progress, setProgress] = useState("");
  const started = useRef(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const top = useRef<HTMLDivElement>(null);
  const byName = useRef(new Map(places.map((p) => [p.n.toLowerCase(), p.k])));

  useEffect(() => () => { pics.forEach((p) => URL.revokeObjectURL(p.url)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => { if (!started.current) { started.current = true; try { track("Contribute start"); } catch {} } };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { start(); setF((x) => ({ ...x, [k]: e.target.value })); };

  const add = (files: FileList | null) => {
    if (!files) return;
    start();
    const room = LIMITS.photos - pics.length;
    const next = Array.from(files).filter((x) => x.type.startsWith("image/") || /\.(heic|heif)$/i.test(x.name)).slice(0, room)
      .map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), where: "", at: "", cap: "" }));
    setErr(files.length > room ? `Up to ${LIMITS.photos} photos for now.` : "");
    setPics((p) => [...p, ...next]);
    if (next[0]) setSel(next[0].id);
    if (!cover && next[0]) setCover(next[0].id);
  };
  const edit = (id: string, patch: Partial<Pic>) => setPics((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => {
    setPics((p) => p.filter((x) => x.id !== id));
    if (cover === id) setCover(null);
    if (avatar === id) setAvatar(null);
    setSel(null);
  };

  const check = (n: number) => {
    if (n === 0) {
      if (!f.name.trim() || !f.area.trim()) return "Add your name and the area you love.";
      if (!EMAIL.test(f.email.trim())) return "Add an email address we can reach you on.";
    }
    if (n === 1) {
      if (!pics.length) return "Add at least one photo.";
      const missing = pics.findIndex((p) => !p.where.trim());
      if (missing >= 0) { setSel(pics[missing].id); return `Tell us where photo ${missing + 1} was taken.`; }
    }
    if (n === 2) {
      if (avatar === "own" && !face) return "Add your profile picture, or pick one of your photos.";
      if (!consent) return "Tick the box so we can show your photos.";
    }
    return "";
  };
  const next = () => {
    const e = check(step);
    setErr(e);
    if (e) return;
    if (step < 2) { setStep(step + 1); top.current?.scrollIntoView({ block: "start" }); return; }
    send();
  };

  const send = async () => {
    setState("sending");
    const sid = crypto.randomUUID();
    const order = [...pics].sort((a, b) => (a.id === cover ? -1 : b.id === cover ? 1 : 0));
    const avIndex = avatar && avatar !== "own" ? order.findIndex((p) => p.id === avatar) + 1 : 1;
    try {
      const all: [number, File][] = [...order.map((p, i) => [i + 1, p.file] as [number, File]), ...(avatar === "own" && face ? [[0, face.file] as [number, File]] : [])];
      for (let i = 0; i < all.length; i++) {
        const [n, file] = all[i];
        setProgress(`Sending ${i + 1} of ${all.length}`);
        let jpg: Blob;
        try { jpg = await toJpeg(file); } catch { throw new Error(`We couldn't read photo ${n || "for your profile"}. Try a different one.`); }
        const body = new FormData();
        body.set("sid", sid); body.set("n", String(n)); body.set("file", jpg, `${n}.jpg`);
        const r = await fetch("/api/contribute/photo", { method: "POST", body });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Upload didn't go through. Please try again.");
      }
      setProgress("Nearly there");
      const r = await fetch("/api/contribute", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ sid, ...f, avatar: avatar === "own" ? "own" : avIndex, consent, photos: order.map((p) => ({ where: p.where, at: p.at, cap: p.cap })) }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "That didn't go through. Please try again.");
      setState("done");
      try { track("Contribute sent", { photos: pics.length }); } catch {}
      window.scrollTo({ top: 0 });
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <div className="cf2-done" role="status">
        <div className="cf2-tick" aria-hidden="true">✓</div>
        <h2 className="ios-big">Thank you, {f.name.trim().split(/\s+/)[0]}.</h2>
        <p>Your photos are with us. We look at every one before it goes on the site, usually within a day or two, and we&apos;ll let you know when your profile is live.</p>
        <p className="muted">You&apos;ll show as {displayName(f.name)}. Nothing is public until then.</p>
      </div>
    );
  }

  const current = pics.find((p) => p.id === sel);
  const ci = current ? pics.indexOf(current) : -1;
  return (
    <div className="cf2" ref={top}>
      <div className="cf2-steps" aria-label={`Step ${step + 1} of 3: ${STEPS[step]}`}>
        <div className="cf2-bar"><span style={{ transform: `scaleX(${(step + 1) / 3})` }} /></div>
        <ol>{STEPS.map((s, i) => <li key={s} className={i === step ? "on" : i < step ? "done" : ""}>{s}</li>)}</ol>
      </div>

      {step === 0 ? (
        <div className="ios">
          <p className="cf-spots"><span className="capsule gold">{spots} of 20 founding spots left</span></p>
          <section className="ios-sec">
            <h2 className="ios-h">About you</h2>
            <div className="ios-group cf2-form">
              <label className="cf2-field"><span>Name</span><input name="name" value={f.name} onChange={set("name")} maxLength={LIMITS.name} autoComplete="name" placeholder="Maria Georgiou" required /></label>
              <label className="cf2-field"><span>Area</span><input name="area" value={f.area} onChange={set("area")} maxLength={LIMITS.area} placeholder="Paralimni" required /></label>
              <label className="cf2-field"><span>About</span><input name="bio" value={f.bio} onChange={set("bio")} maxLength={LIMITS.bio} placeholder="Sunrise chaser (optional)" /></label>
            </div>
            <p className="ios-foot">We show your first name and the first letter of your surname{f.name.trim().includes(" ") ? `, so you'll show as ${displayName(f.name)}` : ""}.</p>
          </section>
          <section className="ios-sec">
            <h2 className="ios-h">Contact</h2>
            <div className="ios-group cf2-form">
              <label className="cf2-field"><span>Email</span><input name="email" type="email" inputMode="email" value={f.email} onChange={set("email")} maxLength={LIMITS.email} autoComplete="email" placeholder="Private, never shown" required /></label>
              <label className="cf2-field"><span>Instagram</span><input name="ig" value={f.ig} onChange={set("ig")} maxLength={LIMITS.ig} autoCapitalize="none" placeholder="@yourname (optional)" /></label>
            </div>
            <label className="cf-hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label>
          </section>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="ios">
          <section className="ios-sec">
            <h2 className="ios-h">Your photos · {pics.length} of {LIMITS.photos}</h2>
            <ul className="cf2-grid">
              {pics.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className={`press${sel === p.id ? " on" : ""}`} onClick={() => setSel(p.id)} aria-label={`Photo ${i + 1}${p.where ? `, ${p.where}` : ", place missing"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" />
                    {cover === p.id ? <span className="cf2-badge">Cover</span> : null}
                    {!p.where.trim() ? <span className="cf2-dot" aria-hidden="true" /> : null}
                  </button>
                </li>
              ))}
              {pics.length < LIMITS.photos ? (
                <li>
                  <label className="cf2-add press">
                    <span aria-hidden="true">+</span>{pics.length ? "Add" : "Add photos"}
                    <input type="file" accept="image/*" multiple onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
                  </label>
                </li>
              ) : null}
            </ul>
            <p className="ios-foot">Places in the Republic of Cyprus, taken by you. Please no close-ups of children or of people who haven&apos;t agreed. Tap a photo to tell us where it is.</p>
          </section>
          {current ? (
            <section className="ios-sec">
              <h2 className="ios-h">Photo {ci + 1}</h2>
              <div className="ios-group cf2-form">
                <label className="cf2-field"><span>Where</span>
                  <input list="cf-places" required maxLength={LIMITS.where} value={current.where} placeholder="Beach, village or place"
                    onChange={(e) => edit(current.id, { where: e.target.value, at: byName.current.get(e.target.value.trim().toLowerCase()) ?? "" })} />
                </label>
                <label className="cf2-field"><span>Words</span>
                  <input maxLength={LIMITS.cap} value={current.cap} placeholder="Go at 7am, it's empty (optional)" onChange={(e) => edit(current.id, { cap: e.target.value })} />
                </label>
                <button type="button" className="ios-row" onClick={() => setCover(current.id)} aria-pressed={cover === current.id}>
                  <span className="ios-row-t"><strong>Use as my cover photo</strong></span>
                  <span className="cf2-check" aria-hidden="true">{cover === current.id ? "✓" : ""}</span>
                </button>
                <button type="button" className="ios-row cf2-remove" onClick={() => remove(current.id)}>Remove this photo</button>
              </div>
            </section>
          ) : null}
          <datalist id="cf-places">{places.map((p) => <option key={p.k} value={p.n}>{p.t}</option>)}</datalist>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="ios">
          <section className="ios-sec">
            <h2 className="ios-h">Profile picture</h2>
            <ul className="cf2-grid cf2-faces">
              <li>
                <label className={`cf2-add press${avatar === "own" ? " on" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {face ? <img src={face.url} alt="Your photo" /> : <><span aria-hidden="true">+</span>A photo of me</>}
                  <input type="file" accept="image/*" onChange={(e) => { const x = e.target.files?.[0]; if (x) { setFace({ file: x, url: URL.createObjectURL(x) }); setAvatar("own"); } e.target.value = ""; }} />
                </label>
              </li>
              {pics.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className={`press${(avatar ?? cover) === p.id ? " on" : ""}`} onClick={() => setAvatar(p.id)} aria-label={`Use photo ${i + 1} as my profile picture`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="ios-foot">Your face, or one of your photos. It shows round, next to your name.</p>
          </section>
          <section className="ios-sec">
            <h2 className="ios-h">Your profile</h2>
            <div className="ios-group">
              <div className="ios-row"><span className="ios-row-t"><strong>{displayName(f.name)}</strong><span>{f.area} · {pics.length} photo{pics.length === 1 ? "" : "s"}</span></span></div>
            </div>
          </section>
          <label className="cf-consent ios-card">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>These are my photos. I&apos;m happy for We Love Cyprus to show them on welovecy.com and in the We Love Cyprus group, always with my name. I keep the copyright and can ask for any photo to be taken down at any time. <a href="/privacy#contributors" target="_blank">How we use your details</a>.</span>
          </label>
        </div>
      ) : null}

      {err ? <p className="cf-err" role="alert">{err}</p> : null}
      {mounted ? createPortal(<div className="cf2-dock">
        {step > 0 ? <button type="button" className="pill-btn ghost press" onClick={() => { setErr(""); setStep(step - 1); }} disabled={state === "sending"}>Back</button> : null}
        <button type="button" className="pill-btn press cf2-next" onClick={next} disabled={state === "sending"}>{state === "sending" ? progress || "Sending" : step < 2 ? "Next" : "Send my photos"}</button>
      </div>, document.body) : null}
    </div>
  );
}
