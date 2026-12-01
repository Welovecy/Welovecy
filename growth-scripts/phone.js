const { chromium } = require('playwright');
const FBUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0.0.40.107;FBBV/680000000;FBDV/iPhone15,3;FBMD/iPhone;FBSN/iOS;FBSV/18.1;FBSS/3;FBCR/;FBID/phone;FBLC/en_GB;FBOP/80]";
const pages = process.argv.slice(2);
(async()=>{
 const b = await chromium.launch();
 const ctx = await b.newContext({ viewport:{width:390,height:844}, userAgent:FBUA, deviceScaleFactor:2, isMobile:true, hasTouch:true });
 await ctx.addInitScript(()=>{ window.__shares=[]; navigator.share = async (d)=>{ window.__shares.push(d); }; });
 const pg = await ctx.newPage();
 for (const p of pages){
  await pg.goto("http://localhost:3207"+p,{waitUntil:"networkidle"}).catch(()=>{});
  const c = pg.locator('.consent .btn-ghost'); if (await c.count()) await c.first().click().catch(()=>{});
  await pg.waitForTimeout(600);
  const n = p==="/"?"home":p.replace(/\//g,"_");
  await pg.screenshot({path:`/home/claude/research/shots/growth/phone${n}.png`});
  const info = await pg.evaluate(()=>{
   const vis = el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0};
   const fold = [...document.querySelectorAll('a,button')].filter(e=>{const r=e.getBoundingClientRect();return vis(e)&&r.top<844&&r.bottom>0}).map(e=>(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,40)).filter(Boolean);
   const all=[...document.querySelectorAll('a,button')].filter(vis).map(e=>(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,30));
   const has = re=>all.filter(t=>re.test(t));
   return {h1:document.querySelector('h1')?.innerText, height:document.body.scrollHeight, fold:fold.slice(0,25), share:has(/share|copy/i), save:has(/^save|saved/i), fb:[...document.querySelectorAll('a[href*="facebook.com"]')].filter(vis).map(a=>a.innerText.trim().slice(0,30)), ask:has(/ask|aphrodite/i).slice(0,5), links:document.querySelectorAll('main a[href^="/"]').length};
  });
  console.log(JSON.stringify({p,...info}));
 }
 await b.close();
})();
