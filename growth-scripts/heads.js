const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:390,height:844}});
for (const p of process.argv.slice(2)){ await pg.goto("http://localhost:3207"+p,{waitUntil:"domcontentloaded"});
 const h=await pg.evaluate(()=>[...document.querySelectorAll('main h2, main h3')].map(e=>e.innerText.trim().slice(0,40)).slice(0,30));
 console.log(p, "::", h.join(" | ")); }
await b.close();})();
