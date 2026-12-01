const { chromium } = require('playwright');
(async()=>{
 const b = await chromium.launch();
 const ctx = await b.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true, userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" });
 await ctx.addInitScript(()=>{ window.__shares=JSON.parse(sessionStorage.getItem('sh')||'[]'); navigator.share = async (d)=>{ window.__shares.push(d); sessionStorage.setItem('sh',JSON.stringify(window.__shares)); }; });
 const pg = await ctx.newPage();
 for (const p of ["/listing/bea-00977","/places/makronissos","/listing/cy-00011"]) {
  await pg.goto("http://localhost:3207"+p,{waitUntil:"networkidle"});
  const c = pg.locator('.consent .btn-ghost'); if (await c.count()) await c.first().click().catch(()=>{});
  const s = pg.locator('.actbar button', {hasText:/^Save$/}); if (await s.count()) await s.first().click(); else console.log("no actbar save on",p);
  if (p==="/listing/cy-00011") { const st=pg.getByRole('button',{name:"I'm staying here"}); if (await st.count()) await st.first().click(); }
 }
 await pg.goto("http://localhost:3207/saved",{waitUntil:"networkidle"}); await pg.waitForTimeout(800);
 await pg.screenshot({path:"/home/claude/research/shots/growth/phone_saved.png", fullPage:true});
 await pg.locator('button[aria-label*="hare"]').first().click(); await pg.waitForTimeout(300);
 console.log("SAVED SHARE:", JSON.stringify(await pg.evaluate(()=>window.__shares)));
 console.log("saved page text:", (await pg.locator('main').innerText()).slice(0,900));
 // quiz
 await pg.goto("http://localhost:3207/quiz",{waitUntil:"networkidle"});
 for (let i=0;i<10;i++){ await pg.locator('.quiz-opt').first().click(); await pg.locator('.quiz-why button').click(); await pg.waitForTimeout(100);}
 await pg.waitForTimeout(400);
 await pg.screenshot({path:"/home/claude/research/shots/growth/phone_quiz_result.png"});
 await pg.getByRole('button',{name:/Share your score/}).click();
 console.log("QUIZ SHARE:", JSON.stringify((await pg.evaluate(()=>window.__shares)).slice(-1)));
 // events add to calendar
 await pg.goto("http://localhost:3207/explore/events",{waitUntil:"networkidle"});
 const cal = await pg.locator('a[href*="/api/ics/"]').evaluateAll(a=>a.slice(0,3).map(x=>[x.innerText,x.getAttribute('href')]));
 console.log("ICS links:", JSON.stringify(cal), "count", await pg.locator('a[href*="/api/ics/"]').count());
 const sh = await pg.locator('main button, main a').evaluateAll(a=>a.map(x=>x.innerText.trim()).filter(t=>/share|whatsapp|invite|send/i.test(t)));
 console.log("events share buttons:", JSON.stringify(sh));
 await b.close();
})();
