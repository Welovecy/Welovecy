const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:390,height:844}});
for (const p of process.argv.slice(2)){ await pg.goto("http://localhost:3207"+p,{waitUntil:"domcontentloaded"});
 const h=await pg.evaluate(()=>[...document.querySelectorAll('main a')].map(a=>a.getAttribute('href')).filter(h=>h&&!h.startsWith('#')));
 console.log(p, "::", [...new Set(h)].join(" ")); }
await b.close();})();
