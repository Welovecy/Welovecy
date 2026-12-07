// Nightly review: walks one page of each kind at phone width, the way a visitor would, and reports what is
// broken, covered up, stuck loading or long. Report only: it never fails a run and publishes nothing.
// Usage: node scripts/check/review.cjs [base url]   (default https://www.welovecy.com)
const { chromium, devices } = require("playwright");
const fs = require("node:fs");

const BASE = (process.argv[2] || process.env.BASE || "https://www.welovecy.com").replace(/\/$/, "");
const PAGES = [
  ["Home", "/"], ["Explore", "/explore"], ["Buses", "/buses"], ["Bus stop", "/buses/stop/bus-4-7280"],
  ["Listing (cafe)", "/listing/cy-00519"], ["Beaches", "/beaches"], ["Stay", "/stay"], ["Search", "/search?q=protaras"],
  ["Pharmacies", "/pharmacies-on-duty"], ["Flights", "/flights"], ["Petrol", "/petrol"], ["Events", "/explore/events"], ["This weekend", "/this-weekend"],
];
// a hotel in Protaras as the visitor's base, so the pieces that depend on it are exercised too
const BASE_HOTEL = { id: "cy-00105", n: "Mandali", ll: [35.019506, 34.04904], href: "/listing/cy-00105", around: "/listing/cy-00105/around" };

(async () => {
const browser = await chromium.launch();
const rows = [], notes = [];
for (const [name, path] of PAGES) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  await ctx.addInitScript((b) => { try { localStorage.setItem("wlc-base-v2", JSON.stringify(b)); localStorage.setItem("wlc-consent", "no"); } catch {} }, BASE_HOTEL);
  // our own check token (GitHub secret WLC_CHECK) lets the firewall tell this run from a bot; sent to our own host only
  if (process.env.WLC_CHECK) await ctx.route((u) => u.host === new URL(BASE).host, (r) => r.continue({ headers: { ...r.request().headers(), "x-wlc-check": process.env.WLC_CHECK } }));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
  page.on("response", (r) => { if (r.status() >= 500) errors.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  const t0 = Date.now();
  let status = 0;
  try { status = (await page.goto(BASE + path, { waitUntil: "load", timeout: 45000 }))?.status() ?? 0; } catch (e) { errors.push(String(e).slice(0, 120)); }
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(1500);

  // first screen: anything fixed sitting on top of a button or link
  const covered = await page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight; };
    const label = (e) => (e.innerText || e.getAttribute("aria-label") || e.getAttribute("title") || "").trim().replace(/\s+/g, " ").slice(0, 30);
    const fixed = [...document.querySelectorAll("a,button")].filter((e) => { for (let n = e; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === "fixed") return vis(e) && n.getBoundingClientRect().width < innerWidth * 0.6; return false; }); // floating buttons only: content is meant to scroll under the full-width bars
    const flow = [...document.querySelectorAll("a,button")].filter((e) => !fixed.includes(e) && vis(e));
    const out = [];
    for (const f of fixed) for (const g of flow) {
      const a = f.getBoundingClientRect(), b = g.getBoundingClientRect();
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 6 && h > 6 && (w * h) / (b.width * b.height) > 0.25) out.push(`"${label(f)}" covers "${label(g)}"`);
    }
    return [...new Set(out)];
  });

  // scroll the whole page slowly, as a thumb would, so lazy sections load
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(250); }
  await page.waitForTimeout(3500);
  const m = await page.evaluate(() => ({
    h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, vw: innerWidth, vh: innerHeight,
    links: document.querySelectorAll("a[href]").length,
    stuck: [...document.querySelectorAll('[aria-busy="true"]')].filter((e) => e.getBoundingClientRect().height > 4).map((e) => (e.closest("section")?.querySelector("h2")?.textContent || e.className || "block").toString().slice(0, 40)),
    empty: [...document.querySelectorAll("main section")].filter((s) => s.getBoundingClientRect().height > 60 && !(s.innerText || "").trim() && !s.querySelector("img,svg,canvas,video")).length,
  }));
  const screens = +(m.h / m.vh).toFixed(1);
  rows.push({ name, path, status, loadMs, screens, links: m.links });
  if (status !== 200) notes.push(`WRONG  ${name}: returned ${status}`);
  for (const e of [...new Set(errors)].slice(0, 3)) notes.push(`WRONG  ${name}: ${e}`);
  if (m.w > m.vw + 1) notes.push(`WRONG  ${name}: scrolls sideways by ${m.w - m.vw}px`);
  for (const c of covered) notes.push(`COVERED  ${name}: ${c}`);
  for (const s of [...new Set(m.stuck)]) notes.push(`STUCK  ${name}: still loading after 4 seconds: ${s}`);
  if (m.empty) notes.push(`EMPTY  ${name}: ${m.empty} blank section(s)`);
  if (screens > 8) notes.push(`LONG  ${name}: ${screens} screens to the bottom`);
  if (m.links > 250) notes.push(`BUSY  ${name}: ${m.links} links on one page`);
  if (loadMs > 6000) notes.push(`SLOW  ${name}: ${(loadMs / 1000).toFixed(1)} s to load`);
  await ctx.close();
}
await browser.close();

const lines = [`# Nightly review of ${BASE}`, "", `Phone width (iPhone 13), ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Report only.`, "",
  notes.length ? "## To look at" : "## Nothing to look at tonight", ...notes.map((n) => `- ${n}`), "",
  "## Every page", "", "| Page | Status | Load | Screens | Links |", "|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.name} \`${r.path}\` | ${r.status} | ${(r.loadMs / 1000).toFixed(1)} s | ${r.screens} | ${r.links} |`)];
const out = lines.join("\n") + "\n";
fs.writeFileSync("review.md", out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
console.log(out);
})();
