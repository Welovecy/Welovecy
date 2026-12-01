const { chromium } = require("playwright");
(async () => {
  const path = process.argv[2] || "/"; const phase = process.argv[3] || "after";
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
  const page = await ctx.newPage(); await page.route(/wikimedia\.org/, r => r.abort());
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 });
  if (phase === "load") await cdp.send("Profiler.start");
  await page.goto("http://localhost:3203" + path, { waitUntil: "load" });
  if (phase === "after") { await page.waitForTimeout(3000); await cdp.send("Profiler.start"); }
  await page.waitForTimeout(phase === "after" ? 5000 : 1500);
  const { profile } = await cdp.send("Profiler.stop");
  const byId = new Map(profile.nodes.map(n => [n.id, n])); const self = new Map();
  const dt = profile.timeDeltas; const counts = new Map();
  profile.samples.forEach((s, i) => counts.set(s, (counts.get(s) || 0) + (dt[i] || 0)));
  for (const [id, us] of counts) { const n = byId.get(id); const cf = n.callFrame; const k = (cf.functionName || "(anon)") + " " + cf.url.replace(/.*\//, "") + ":" + cf.lineNumber; self.set(k, (self.get(k) || 0) + us); }
  const tot = [...self.values()].reduce((a, b) => a + b, 0);
  console.log("total ms", Math.round(tot / 1000));
  [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18).forEach(([k, v]) => console.log(Math.round(v / 1000) + "ms\t" + k));
  await b.close();
})();
