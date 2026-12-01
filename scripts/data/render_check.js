// Visit sample pages at phone width; record headings, internal link targets grouped by type, and key widgets.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:3204';
const pages = process.env.P2 ? require('./pages2.js').map(([l,p])=>[l,p.replace('%T%','culture').replace('%E%','x')]) : [
 ['beach listing','/listing/bea-01007'],['beach listing (no photo)','/listing/bea-00966'],['beach place page','/places/nissi'],
 ['hotel listing','/listing/cy-02603'],['apartment no pin','/listing/cy-02186'],['restaurant listing','/listing/cy-02790'],
 ['pharmacy listing','/listing/pha-00018'],['supermarket listing','/listing/sup-00788'],['attraction listing','/listing/att-aphrodite-waterpark'],
 ['village place','/places/kakopetria'],['sight place','/places/cape-greco'],['destination','/destinations/protaras'],['locality','/destinations/protaras/pernera'],
 ['stay area','/stay/protaras'],['hotels-near','/hotels-near/fig-tree-bay'],['weather index','/weather'],['weather month','/weather/december'],
 ['events','/explore/events'],['festivals','/explore/festivals'],['christmas markets','/christmas-markets'],['guide','/guides/nissi-beach-guide'],['guide 2','/guides/troodos-villages-day-trip'],
 ['update item','/updates/snow-on-troodos-first-of-the-season'],['updates list','/updates'],['bus stop','/buses/stop/'+'%STOP%'],['eat area','/eat-drink/paphos'],['eat cuisine','/eat-drink/paphos/seafood'],
 ['essentials area kind','/essentials/protaras/pharmacy'],['petrol','/petrol'],['duty district','/pharmacies-on-duty/famagusta'],['must-see','/must-see'],['beaches index','/beaches'],
 ['listing around','/listing/cy-02603/around'],['place around','/places/nissi/around'],['things','/things'],['winter','/winter'],['home','/'],['distances route','/distances/%ROUTE%'],['partner','/partners/cy-cruises'],['know','/know-before-you-go']
].map(x=>x);
const cat = (h) => {
  const m = [['/listing/bea-','beach-listing'],['/listing/pha-','pharmacy'],['/listing/sup-','supermarket'],['/listing/att-','attraction'],['/listing/','listing(biz/poi)'],['/places/','place'],['/hotels-near','hotels-near'],['/stay','stay'],['/eat-drink','eat-drink'],['/guides','guide'],['/updates','update'],['/explore/events','events'],['/explore/festivals','festivals'],['/explore','explore'],['/christmas-markets','events'],['/weather','weather'],['/buses','buses'],['/pharmacies-on-duty','duty'],['/petrol','petrol'],['/destinations','destination'],['/essentials','essentials'],['/partners','partner'],['/must-see','must-see'],['/beaches','beaches'],['/know-before-you-go','know'],['/distances','distances'],['/around','around'],['/things','things'],['/unesco','unesco'],['/wine','wine'],['/winter','winter']];
  for (const [p,c] of m) if (h.startsWith(p)) return c;
  return 'other:'+h.split('/')[1];
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const out = [];
  const stop = JSON.parse(fs.readFileSync(process.env.STOPS)).slice(0,1)[0];
  for (let [label, path] of pages) {
    path = path.replace('%STOP%', stop).replace('%ROUTE%', process.env.ROUTE || '');
    const pg = await ctx.newPage();
    try {
      const r = await pg.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
      await pg.waitForTimeout(800);
      const data = await pg.evaluate(() => {
        const main = document.querySelector('main') || document.body;
        const hs = [...main.querySelectorAll('h1,h2,h3')].map(h => h.tagName + ':' + h.textContent.trim().slice(0, 60));
        const links = [...main.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h.startsWith('/') && !h.startsWith('/#'));
        const ext = [...main.querySelectorAll('a[href^="http"]')].map(a => new URL(a.href).hostname);
        const txt = main.innerText;
        return { hs, links, ext, len: txt.length,
          flags: { weather: /°C|°/.test(txt), aphrodite: !!main.querySelector('[class*=ask], .ask-about, button[aria-label*=Aphrodite]') || /Ask Aphrodite/i.test(txt),
            fromYou: /from you|from your|your hotel|staying/i.test(txt), bus: /bus/i.test(txt), events: /event|festival|market/i.test(txt), family: /famil|kids|children/i.test(txt) } };
      });
      const groups = {};
      for (const l of data.links) { const c = cat(l); groups[c] = (groups[c] || 0) + 1; }
      out.push({ label, path, status: r.status(), headings: data.hs, linkTypes: groups, extHosts: [...new Set(data.ext)].slice(0, 12), textLen: data.len, flags: data.flags });
      const safe = label.replace(/[^a-z0-9]+/gi, '-');
      if (process.env.SHOTS) await pg.screenshot({ path: `/home/claude/research/shots/data/${safe}.png`, fullPage: true });
    } catch (e) { out.push({ label, path, error: String(e).slice(0, 200) }); }
    await pg.close();
  }
  fs.writeFileSync(process.env.OUT || '/home/claude/research/scripts/data/render.json', JSON.stringify(out, null, 1));
  await b.close();
})();
