const { chromium } = require('playwright');
const B = 'http://localhost:3209';
const OUT = '/home/claude/research/shots/journeys/';
async function phone(opts = {}) {
  const browser = await chromium.launch();
  const ctxOpts = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' };
  if (opts.geo) { ctxOpts.geolocation = { latitude: opts.geo[0], longitude: opts.geo[1] }; ctxOpts.permissions = ['geolocation']; }
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const t0 = Date.now();
  const log = [];
  page.step = async (name, note='') => { await page.waitForTimeout(400); await page.screenshot({ path: OUT + name + '.png' }); log.push(`${((Date.now()-t0)/1000).toFixed(1)}s ${name} ${page.url().replace(B,'')} ${note}`); };
  page.go = async (p) => { await page.goto(B + p, { waitUntil: 'networkidle' }).catch(()=>{}); try { await page.click('.consent .btn-ghost', { timeout: 1500 }); } catch {} };
  page.txt = async (sel='main') => (await page.locator(sel).first().innerText().catch(()=>'')).replace(/\n{2,}/g,'\n');
  page.scrollTo = async (y) => { await page.evaluate((y)=>window.scrollTo(0,y), y); await page.waitForTimeout(300); };
  page.height = async () => page.evaluate(()=>document.body.scrollHeight);
  return { browser, ctx, page, log, done: async () => { console.log(log.join('\n')); await browser.close(); } };
}
module.exports = { phone, B };
