const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('wlc-base-v2', JSON.stringify({ id: 'cy-02603', n: 'Maris Grand', ll: [35.0125, 34.0567], href: '/listing/cy-02603', around: '/listing/cy-02603/around', area: 'protaras' })); localStorage.setItem('wlc-consent','no'); } catch {} });
  const paths = ['/', '/listing/bea-01007', '/places/nissi', '/beaches', '/explore/events', '/weather', '/weather/december', '/guides/nissi-beach-guide', '/listing/cy-02790', '/destinations/protaras', '/eat-drink/protaras', '/petrol', '/buses', '/updates/snow-on-troodos-first-of-the-season', '/christmas-markets', '/pharmacies-on-duty', '/must-see', '/hotels-near/fig-tree-bay', '/stay/protaras'];
  for (const p of paths) {
    const pg = await ctx.newPage(); await pg.goto('http://localhost:3204' + p, { waitUntil: 'networkidle' }); await pg.waitForTimeout(700);
    const t = await pg.evaluate(() => document.querySelector('main')?.innerText || document.body.innerText);
    const hits = (t.match(/[^\n]*Maris Grand[^\n]*/g) || []).slice(0, 3);
    console.log(p, '=>', hits.length ? hits.join(' || ').slice(0, 220) : 'NO BASE USE');
    await pg.close();
  }
  await b.close();
})();
