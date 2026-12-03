// Render pages that need a real browser (JavaScript sites, bot checks) and keep their text and image URLs.
// Reads scripts/research/render.txt; merges results into research_check/index.json with "rendered": true.
const fs = require("fs"), crypto = require("crypto");
const { chromium } = require("playwright");
(async () => {
  const urls = fs.readFileSync("scripts/research/render.txt", "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const idxPath = "research_check/index.json";
  const idx = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, "utf8")) : {};
  fs.mkdirSync("research_check/text", { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 (welovecy.com source check)", viewport: { width: 1280, height: 900 } });
  for (const u of urls) {
    const k = crypto.createHash("sha1").update("r:" + u).digest("hex").slice(0, 12);
    const r = { url: u, file: `text/${k}.txt`, rendered: true };
    const p = await ctx.newPage();
    try {
      const resp = await p.goto(u, { waitUntil: "networkidle", timeout: 45000 });
      await p.waitForTimeout(2500);
      r.status = resp ? resp.status() : null;
      const t = await p.evaluate(() => document.body.innerText);
      r.imgs = await p.evaluate(() => [...new Set([...document.querySelectorAll("img")].map((i) => i.currentSrc || i.src).filter((s) => s && s.startsWith("http")))].slice(0, 40));
      r.links = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='tel:'],a[href^='mailto:'],a[href*='wa.me']")].map((a) => a.getAttribute("href")))].slice(0, 20));
      fs.writeFileSync(`research_check/${r.file}`, t.slice(0, 400000));
      r.chars = t.length;
    } catch (e) { r.error = String(e).slice(0, 200); }
    await p.close();
    idx["render:" + u] = r;
  }
  await b.close();
  fs.writeFileSync(idxPath, JSON.stringify(idx, null, 1));
  console.log(urls.length, "rendered");
})();
