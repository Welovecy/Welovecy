const { chromium } = require("playwright");
(async () => { const b = await chromium.launch();
 for (const p of ["/stay/ayianapa", "/must-see", "/eat-drink/ayianapa/restaurants", "/listing/cy-00011"]) {
 const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true }); await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
 const page = await ctx.newPage(); await page.route(/wikimedia|fonts\.g/, r => r.abort());
 let n = 0, bytes = 0; const cdp = await ctx.newCDPSession(page); await cdp.send("Network.enable"); const ids = new Set();
 cdp.on("Network.requestWillBeSent", e => { if (e.request.url.includes("_rsc=")) ids.add(e.requestId); });
 cdp.on("Network.loadingFinished", e => { if (ids.has(e.requestId)) { n++; bytes += e.encodedDataLength; } });
 await page.goto("http://localhost:3203" + p); await page.waitForTimeout(2000);
 const n0 = n, b0 = bytes;
 const h = await page.evaluate(() => document.documentElement.scrollHeight);
 for (let y = 0; y < h; y += 600) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(150); }
 await page.waitForTimeout(2000);
 console.log(p, "RSC prefetches on load:", n0, Math.round(b0/1024)+"KB", "| after scrolling page:", n, Math.round(bytes/1024)+"KB");
 await ctx.close(); }
 await b.close(); })();
