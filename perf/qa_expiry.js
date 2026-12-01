const { chromium, BASE, phone, log, shot } = require("./qa_lib");
(async () => { const b = await chromium.launch();
 for (const when of [null, "2026-12-02T08:00:00+02:00"]) {
  const { ctx, page } = await phone(b, {});
  if (when) await page.addInitScript((w) => { const T = new Date(w).getTime(); const D = Date; const off = T - D.now(); class FD extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } } globalThis.Date = FD; }, when);
  await page.addInitScript(() => { window.__cls = []; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls.push([Math.round(e.startTime), +e.value.toFixed(4), (e.sources||[]).map(s => s.node && (s.node.className||s.node.nodeName)).slice(0,3).join(",")]); }).observe({ type: "layout-shift", buffered: true }); });
  const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 }); await page.goto(BASE + "/beaches"); await page.waitForTimeout(6000); await shot(page, "qa-expiry-" + (when ? "after" : "now")); await page.waitForTimeout(3000);
  log(when || "now", "warnbar:", await page.locator(".up-warnbar").count(), "shifts:", JSON.stringify(await page.evaluate(() => window.__cls)));
  await ctx.close(); }
 await b.close(); })();
