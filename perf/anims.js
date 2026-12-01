const { chromium } = require("playwright");
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
 await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
 const page = await ctx.newPage(); await page.route(/wikimedia|fonts\.g/, r => r.abort());
 await page.goto("http://localhost:3203" + (process.argv[2] || "/")); await page.waitForTimeout(5000);
 console.log(await page.evaluate(() => document.getAnimations().map(a => { const t = a.effect && a.effect.target; const r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : {}; return `${a.animationName || a.transitionProperty || a.constructor.name} on ${t ? (t.tagName + "." + (t.className && t.className.baseVal !== undefined ? t.className.baseVal : t.className)).slice(0, 50) : "?"} y=${Math.round(r.top)} ${a.playState} iter=${a.effect.getTiming().iterations}`; }).join("\n")));
 // timers / intervals
 await b.close(); })();
