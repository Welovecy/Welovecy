const { chromium } = require("playwright");
const BASE = "http://localhost:3203";
const SHOTS = "/home/claude/research/shots/performance/";
async function phone(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: opts.geo ? ["geolocation"] : [], geolocation: opts.geo, colorScheme: opts.dark ? "dark" : "light", reducedMotion: opts.reduce ? "reduce" : "no-preference", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1", ...(opts.ctx || {}) });
  if (!opts.keepConsent) await ctx.addInitScript(() => { try { if (!localStorage.getItem("wlc-consent")) localStorage.setItem("wlc-consent", "no"); } catch {} });
  const page = await ctx.newPage();
  await page.route(/wikimedia\.org|fonts\.g|openfreemap|clarity/, (r) => r.abort());
  page.__errors = [];
  page.on("pageerror", (e) => page.__errors.push("PAGEERROR " + e.message.slice(0, 200)));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|_vercel|MIME type/.test(m.text())) page.__errors.push(m.text().slice(0, 200)); });
  return { ctx, page };
}
const log = (...a) => console.log(...a);
const shot = (page, n, full) => page.screenshot({ path: SHOTS + n + ".png", fullPage: !!full });
module.exports = { chromium, BASE, phone, log, shot };
