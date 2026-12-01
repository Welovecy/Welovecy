const { chromium, BASE, phone, log, shot } = require("./qa_lib");
(async () => { const b = await chromium.launch();
 const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, serviceWorkers: "allow" });
 await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
 const page = await ctx.newPage();
 await page.goto(BASE + "/"); await page.waitForTimeout(3000);
 log("sw controller after first load:", await page.evaluate(() => !!navigator.serviceWorker.controller), await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length));
 await page.reload(); await page.waitForTimeout(1500);
 log("controller after reload:", await page.evaluate(() => !!navigator.serviceWorker.controller));
 for (const p of ["/beaches", "/pharmacies-on-duty/famagusta", "/buses/stop/bus-10-3781"]) { await page.goto(BASE + p); await page.waitForTimeout(1500); }
 log("cache keys:", await page.evaluate(async () => { const out = []; for (const k of await caches.keys()) { const c = await caches.open(k); const ks = await c.keys(); out.push(k + ":" + ks.length + " " + ks.map(r => new URL(r.url).pathname).filter(p => !p.startsWith("/_next")).join(",")); } return out; }));
 await ctx.setOffline(true);
 for (const p of ["/beaches", "/pharmacies-on-duty/famagusta", "/places/nissi", "/buses/stop/bus-10-3781"]) {
  try { await page.goto(BASE + p, { timeout: 15000 }); await page.waitForTimeout(1500); log("OFFLINE", p, "=>", (await page.locator("h1").first().innerText().catch(() => "?")).slice(0, 60), "| css applied:", await page.evaluate(() => getComputedStyle(document.body).fontFamily.slice(0, 30)), "| next buses:", (await page.locator(".nb").first().innerText().catch(() => "-")).replace(/\s+/g, " ").slice(0, 80)); }
  catch (e) { log("OFFLINE", p, "FAIL", e.message.slice(0, 80)); }
 }
 await shot(page, "qa-offline-stop");
 // client-side nav while offline from a cached page
 await page.goto(BASE + "/beaches"); await page.waitForTimeout(1000);
 await page.locator("nav.tabbar a", { hasText: "Saved" }).click(); await page.waitForTimeout(3000);
 log("OFFLINE tabbar -> Saved:", page.url(), (await page.locator("h1").first().innerText().catch(() => "?")).slice(0, 60));
 await page.locator("nav.tabbar a", { hasText: "Around you" }).click(); await page.waitForTimeout(3000);
 log("OFFLINE tabbar -> Around (uncached):", page.url(), (await page.locator("h1").first().innerText().catch(() => "?")).slice(0, 60));
 await shot(page, "qa-offline-nav");
 // Slow network: 1.5s race serves stale page?
 await ctx.setOffline(false);
 const cdp = await ctx.newCDPSession(page); await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 2500, downloadThroughput: 50000, uploadThroughput: 50000 });
 const t0 = Date.now(); await page.goto(BASE + "/pharmacies-on-duty/famagusta"); log("slow net: cached copy shown after", Date.now() - t0, "ms");
 await b.close(); })();
