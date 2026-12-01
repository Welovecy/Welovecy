const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:3201';
const urls = process.argv[2].split(',');
const width = +(process.argv[3]||390), height = width===390?844:900;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const out = [];
  for (const u of urls) {
    const p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type()==='error') errs.push(m.text().slice(0,120)); });
    let st=0; try { const r = await p.goto(BASE+u, { waitUntil: 'networkidle', timeout: 30000 }); st = r.status(); } catch(e){ errs.push('NAV '+e.message.slice(0,80)); }
    try { await p.click('.consent .btn-ghost', { timeout: 1500 }); } catch {}
    await p.waitForTimeout(600);
    const info = await p.evaluate(() => {
      const t = s => [...document.querySelectorAll(s)].map(e => e.innerText.trim().replace(/\s+/g,' ')).filter(Boolean);
      const main = document.querySelector('main') || document.body;
      const links = [...main.querySelectorAll('a[href^="/"]')].map(a=>a.getAttribute('href'));
      const txt = main.innerText;
      return { title: document.title, h1: t('h1').slice(0,2), h2: t('h2').slice(0,14),
        words: txt.split(/\s+/).length, intLinks: links.length, uniqLinks: new Set(links).size,
        linkPrefixes: [...new Set(links.map(l=>'/'+(l.split('/')[1]||'')))].slice(0,30),
        overflow: document.documentElement.scrollWidth > innerWidth + 1, docH: document.documentElement.scrollHeight,
        buttons: t('main button').slice(0,20), robots: document.querySelector('meta[name=robots]')?.content||'',
        hasSave: !!document.querySelector('.t-like-icon'), hasOrb: !!document.querySelector('[class*=orb], [aria-label*=Aphrodite]'),
        imgs: document.querySelectorAll('main img').length };
    });
    const name = u.replace(/[^a-z0-9]+/gi,'_').slice(0,60)||'home';
    await p.screenshot({ path: `/home/claude/research/shots/product/${width}_${name}.png`, fullPage: false });
    out.push({ u, st, errs: errs.slice(0,3), ...info }); await p.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
