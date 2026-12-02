"use client";
import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { LIMITS } from "@/lib/contributorLimits";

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

export function ContributeForm({ places, spots }: { places: PlaceOpt[]; spots: number }) {
  const [pics, setPics] = useState<Pic[]>([]);
  const [face, setFace] = useState<{ file: File; url: string } | null>(null);
  const [avatar, setAvatar] = useState<"own" | number>(1);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const [progress, setProgress] = useState("");
  const [name, setName] = useState("");
  const started = useRef(false);
  const byName = useRef(new Map(places.map((p) => [p.n.toLowerCase(), p.k])));

  useEffect(() => () => { pics.forEach((p) => URL.revokeObjectURL(p.url)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => { if (!started.current) { started.current = true; track("Contribute start"); } };

  const add = (files: FileList | null) => {
    if (!files) return;
    start();
    const room = LIMITS.photos - pics.length;
    const next = Array.from(files).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name)).slice(0, room)
      .map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), where: "", at: "", cap: "" }));
    if (files.length > room) setErr(`Up to ${LIMITS.photos} photos for now. You can send more once your profile is up.`);
    setPics((p) => [...p, ...next]);
  };
  const edit = (id: string, patch: Partial<Pic>) => setPics((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => setPics((p) => {
    const i = p.findIndex((x) => x.id === id);
    if (typeof avatar === "number" && avatar === i + 1) setAvatar(1);
    return p.filter((x) => x.id !== id);
  });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const f = new FormData(e.currentTarget);
    if (!pics.length) { setErr("Add at least one photo."); return; }
    if (avatar === "own" && !face) { setErr("Add your profile picture, or pick one of your photos."); return; }
    if (pics.some((p) => !p.where.trim())) { setErr("Tell us where each photo was taken."); return; }
    setState("sending");
    const sid = crypto.randomUUID();
    try {
      const all: [number, File][] = [...pics.map((p, i) => [i + 1, p.file] as [number, File]), ...(avatar === "own" && face ? [[0, face.file] as [number, File]] : [])];
      for (let i = 0; i < all.length; i++) {
        const [n, file] = all[i];
        setProgress(`Sending photo ${i + 1} of ${all.length}`);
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
        body: JSON.stringify({
          sid, name: f.get("name"), area: f.get("area"), bio: f.get("bio"), email: f.get("email"), ig: f.get("ig"), website: f.get("website"),
          avatar, consent: f.get("consent") === "on",
          photos: pics.map((p) => ({ where: p.where, at: p.at, cap: p.cap })),
        }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "That didn't go through. Please try again.");
      setState("done");
      track("Contribute sent", { photos: pics.length });
      window.scrollTo({ top: 0 });
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <div className="cf-done panel" role="status">
        <h2>Thank you{name ? `, ${name.split(" ")[0]}` : ""}.</h2>
        <p>Your photos are with us. We look at every one before it goes on the site, usually within a day or two, and we&apos;ll email you when your profile is live.</p>
        <p className="muted">Nothing is public until then.</p>
      </div>
    );
  }

  return (
    <form className="cf" onSubmit={submit} onFocus={start} noValidate={false}>
      <p className="cf-spots"><b>{spots} of 20</b> founding spots left</p>

      <fieldset className="cf-set">
        <legend>About you</legend>
        <label className="cf-l"><span>Your name <span className="muted">(we show your first name and the first letter of your surname)</span></span>
          <input className="field" name="name" required maxLength={LIMITS.name} autoComplete="name" placeholder="e.g. Maria Georgiou" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="cf-l"><span>Where in Cyprus you are, or love most</span>
          <input className="field" name="area" required maxLength={LIMITS.area} placeholder="e.g. Paralimni" />
        </label>
        <label className="cf-l"><span>One line about you <span className="muted">(optional)</span></span>
          <input className="field" name="bio" maxLength={LIMITS.bio} placeholder="e.g. Sunrise chaser on the east coast" />
        </label>
        <label className="cf-l"><span>Email <span className="muted">(private, only to tell you when you&apos;re live)</span></span>
          <input className="field" name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" inputMode="email" />
        </label>
        <label className="cf-l"><span>Instagram <span className="muted">(optional, we link to it)</span></span>
          <input className="field" name="ig" maxLength={LIMITS.ig} placeholder="@yourname" autoCapitalize="none" />
        </label>
        <label className="cf-hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </fieldset>

      <fieldset className="cf-set">
        <legend>Your photos</legend>
        <p className="muted small">Up to {LIMITS.photos}. Places in the Republic of Cyprus, taken by you. Please no close-ups of children or of people who haven&apos;t agreed.</p>
        {pics.length ? (
          <ul className="cf-pics">
            {pics.map((p, i) => (
              <li key={p.id} className="cf-pic">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`Photo ${i + 1}`} width={88} height={88} />
                <div className="cf-pic-f">
                  <label className="cf-l"><span>Where is it?</span>
                    <input className="field" list="cf-places" required maxLength={LIMITS.where} value={p.where} placeholder="Beach, village or place"
                      onChange={(e) => edit(p.id, { where: e.target.value, at: byName.current.get(e.target.value.trim().toLowerCase()) ?? "" })} />
                  </label>
                  <label className="cf-l"><span>A few words <span className="muted">(optional)</span></span>
                    <input className="field" maxLength={LIMITS.cap} value={p.cap} placeholder="e.g. Go at 7am, it's empty" onChange={(e) => edit(p.id, { cap: e.target.value })} />
                  </label>
                  <div className="cf-pic-a">
                    <label className="cf-radio"><input type="radio" name="av" checked={avatar === i + 1} onChange={() => setAvatar(i + 1)} /> Use as my profile picture</label>
                    <button type="button" className="linkbtn" onClick={() => remove(p.id)}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        {pics.length < LIMITS.photos ? (
          <label className="btn btn-ghost cf-add">
            {pics.length ? "Add more photos" : "Choose photos"}
            <input type="file" accept="image/*" multiple onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
          </label>
        ) : null}
        <datalist id="cf-places">{places.map((p) => <option key={p.k} value={p.n}>{p.t}</option>)}</datalist>
      </fieldset>

      <fieldset className="cf-set">
        <legend>Profile picture</legend>
        <label className="cf-radio"><input type="radio" name="av" checked={avatar !== "own"} onChange={() => setAvatar(1)} /> One of my photos {pics.length ? "(pick it above)" : ""}</label>
        <label className="cf-radio"><input type="radio" name="av" checked={avatar === "own"} onChange={() => setAvatar("own")} /> A photo of me</label>
        {avatar === "own" ? (
          <div className="cf-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {face ? <img src={face.url} alt="Your profile picture" width={64} height={64} /> : null}
            <label className="btn btn-ghost cf-add">{face ? "Change" : "Choose a photo of you"}
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFace({ file: f, url: URL.createObjectURL(f) }); e.target.value = ""; }} />
            </label>
          </div>
        ) : null}
      </fieldset>

      <label className="cf-consent">
        <input type="checkbox" name="consent" required />
        <span>These are my photos. I&apos;m happy for We Love Cyprus to show them on welovecy.com and in the We Love Cyprus group, always with my name. I keep the copyright and can ask for any photo to be taken down at any time. <a href="/privacy#contributors" target="_blank">How we use your details</a>.</span>
      </label>

      {err ? <p className="cf-err" role="alert">{err}</p> : null}
      <button type="submit" className="btn btn-primary cf-send" disabled={state === "sending"}>{state === "sending" ? progress || "Sending" : "Send my photos"}</button>
      <p className="muted small">We check every photo before it shows. Nothing is public until we email you.</p>
    </form>
  );
}
