// Compare idle main-thread busy time with motion on vs reduced (which kills infinite animations)
const { chromium } = require("playwright");
(async () => { const b = await chromium.launch();
 for (const path of ["/", "/guides/christmas-new-year-and-epiphany-in-cyprus"]) for (const rm of ["no-preference", "reduce"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, reducedMotion: rm });
  await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
  const page = await ctx.newPage(); await page.route(/wikimedia|fonts\.g/, r => r.abort());
  const cdp = await ctx.newCDPSession(page); await cdp.send("Performance.enable"); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto("http://localhost:3203" + path); await page.waitForTimeout(8000);
  const g = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
  const a = await g(); await page.waitForTimeout(5000); const z = await g();
  console.log(path, rm, "idle 5s: task", Math.round((z.TaskDuration - a.TaskDuration) * 1000), "ms, layout", Math.round((z.LayoutDuration - a.LayoutDuration) * 1000), "ms, style", Math.round((z.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), "ms, script", Math.round((z.ScriptDuration - a.ScriptDuration) * 1000), "ms");
  await ctx.close(); }
 await b.close(); })();
