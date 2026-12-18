// Render pages that need a real browser (JavaScript sites, bot checks) and keep their text and image URLs.
// Reads scripts/research/render.txt; merges results into research_check/index.json with "rendered": true.
// A line starting with "+ " also reads up to two pages of the same site whose link looks like contact or opening hours;
// their text is appended after a "=== <url> ===" line. Six pages at a time.
const fs = require("fs"), crypto = require("crypto");
const { chromium } = require("playwright");
const MORE = /contact|hours|opening|find-?us|location|visit|about|info|reserv|book|branch|store|restaurant|epikoinonia|επικοινων|ωράρι|ωρες|ώρες|κρατήσ|καταστήμ/i;
(async () => {
  const lines = fs.readFileSync("scripts/research/render.txt", "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const idxPath = "research_check/index.json";
  const idx = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, "utf8")) : {};
  fs.mkdirSync("research_check/text", { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 (welovecy.com source check)", viewport: { width: 1280, height: 900 } });
  const open = async (p, u) => {
    const resp = await p.goto(u, { waitUntil: "domcontentloaded", timeout: 30000 });
    await p.waitForLoadState("networkidle", { timeout: 9000 }).catch(() => {});
    await p.waitForTimeout(1500);
    return resp;
  };
  const one = async (line) => {
    const wide = line.startsWith("++ ");
    const deep = wide || line.startsWith("+ ");
    const u = wide ? line.slice(3).trim() : deep ? line.slice(2).trim() : line;
    const k = crypto.createHash("sha1").update("r:" + u).digest("hex").slice(0, 12);
    const r = { url: u, file: `text/${k}.txt`, rendered: true };
    const p = await ctx.newPage();
    try {
      let resp;
      try { resp = await open(p, u); }
      catch (e) {
        // one more try on the other scheme or host spelling, for sites that moved to https or dropped www
        const x = new URL(u); const alt = [];
        if (x.protocol === "http:") alt.push(u.replace(/^http:/, "https:"));
        alt.push(x.host.startsWith("www.") ? u.replace("://www.", "://") : u.replace("://", "://www."));
        let ok = false;
        for (const a of alt) { try { resp = await open(p, a); ok = true; break; } catch {} }
        if (!ok) throw e;
      }
      if (wide) { await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)).catch(() => {}); await p.waitForTimeout(3500); }
      r.status = resp ? resp.status() : null;
      r.final = p.url();
      let t = await p.evaluate(() => document.body.innerText);
      r.imgs = await p.evaluate(() => [...new Set([...document.querySelectorAll("img")].map((i) => i.currentSrc || i.src).filter((s) => s && s.startsWith("http")))].slice(0, 40));
      r.links = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='tel:'],a[href^='mailto:'],a[href*='wa.me']")].map((a) => a.getAttribute("href")))].slice(0, 20));
      r.social = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href*='instagram.com'],a[href*='facebook.com']")].map((a) => a.href))].slice(0, 10));
      if (deep) {
        const host = new URL(p.url()).host;
        const cands = await p.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => [a.href, (a.innerText || "").trim().slice(0, 60)]));
        const seen = new Set([p.url().split("#")[0]]);
        const more = [];
        for (const [h, txt] of cands) {
          let x; try { x = new URL(h); } catch { continue; }
          const clean = h.split("#")[0];
          if (x.host !== host || seen.has(clean) || !/^https?:/.test(h)) continue;
          if (MORE.test(x.pathname) || MORE.test(txt)) { seen.add(clean); more.push(clean); }
          if (more.length >= (wide ? 6 : 2)) break;
        }
        r.more = more;
        for (const m of more) {
          try { await open(p, m); t += `\n\n=== ${m} ===\n` + (await p.evaluate(() => document.body.innerText)); } catch (e) { t += `\n\n=== ${m} === (failed)`; }
        }
      }
      fs.writeFileSync(`research_check/${r.file}`, t.slice(0, 400000));
      r.chars = t.length;
    } catch (e) { r.error = String(e).slice(0, 200); }
    await p.close().catch(() => {});
    idx["render:" + u] = r;
  };
  let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < lines.length) await one(lines[i++]); }));
  await b.close();
  fs.writeFileSync(idxPath, JSON.stringify(idx, null, 1));
  console.log(lines.length, "rendered");
})();
