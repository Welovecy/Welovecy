// Lab measurement: phone (390x844, 4x CPU, slow-4G-ish) and desktop.
// Usage: node measure.js phone|desktop [filter]
const { chromium } = require("playwright");
const fs = require("fs");
const URLS = require("./urls");
const BASE = "http://localhost:3203";
const mode = process.argv[2] || "phone";
const filter = process.argv[3];
const out = `/home/claude/research/perf/metrics-${mode}.json`;

const initScript = () => {
  window.__m = { lcp: 0, lcpEl: "", cls: 0, clsAfterLoad: 0, shifts: [], longTasks: [], tbt: 0, loaded: false };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; const el = e.element; window.__m.lcpEl = el ? (el.tagName + "." + (el.className || "").toString().slice(0, 40) + " " + (el.textContent || "").trim().slice(0, 40)) : e.url; } }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; window.__m.cls += e.value; if (window.__m.loaded) window.__m.clsAfterLoad += e.value; window.__m.shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), src: (e.sources || []).map((s) => s.node ? (s.node.nodeName + "." + (s.node.className || "").toString().slice(0, 30)) : "?").slice(0, 3) }); } }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.longTasks.push(Math.round(e.duration)); window.__m.tbt += Math.max(0, e.duration - 50); } }).observe({ type: "longtask", buffered: true });
  addEventListener("load", () => setTimeout(() => (window.__m.loaded = true), 0));
};

(async () => {
  const browser = await chromium.launch();
  const phone = mode === "phone";
  const results = fs.existsSync(out) && filter ? JSON.parse(fs.readFileSync(out)) : {};
  for (const [name, path] of URLS) {
    if (filter && !name.includes(filter)) continue;
    const ctx = await browser.newContext(phone
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }
      : { viewport: { width: 1440, height: 900 } });
    // Pretend cookie choice made so the banner doesn't count (measure it separately)
    await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
    const page = await ctx.newPage();
    await page.addInitScript(initScript);
    await page.route(/wikimedia\.org/, (r) => r.abort());
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Performance.enable");
    if (phone) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    }
    const reqs = new Map(); let bytes = 0, js = 0, css = 0, html = 0, img = 0, font = 0, other = 0, n = 0; const errors = [];
    cdp.on("Network.responseReceived", (e) => reqs.set(e.requestId, { type: e.type, url: e.response.url, status: e.response.status }));
    cdp.on("Network.loadingFinished", (e) => { const r = reqs.get(e.requestId); n++; bytes += e.encodedDataLength; const t = r ? r.type : "";
      if (t === "Script") js += e.encodedDataLength; else if (t === "Stylesheet") css += e.encodedDataLength; else if (t === "Document") html += e.encodedDataLength; else if (t === "Image") img += e.encodedDataLength; else if (t === "Font") font += e.encodedDataLength; else other += e.encodedDataLength; });
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 160)); });
    page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message.slice(0, 160)));
    const t0 = Date.now();
    let status = 0;
    try { const resp = await page.goto(BASE + path, { waitUntil: "load", timeout: 90000 }); status = resp.status(); } catch (e) { errors.push("GOTO " + e.message.slice(0, 100)); }
    const loadMs = Date.now() - t0;
    await page.waitForTimeout(phone ? 4000 : 2000);
    // scroll through page to catch late shifts and lazy content
    const docH = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(docH, 12000); y += 700) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(800);
    const m = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      const overflowEls = [];
      const vw = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > vw + 1) {
        for (const el of document.querySelectorAll("body *")) { const r = el.getBoundingClientRect(); if (r.right > vw + 1 && r.width > 0 && getComputedStyle(el).position !== "fixed") { overflowEls.push(el.tagName + "." + (el.className || "").toString().slice(0, 40) + " r=" + Math.round(r.right)); if (overflowEls.length > 4) break; } }
      }
      return { ...window.__m, fcp: fcp ? fcp.startTime : 0, ttfb: nav ? nav.responseStart : 0, dcl: nav ? nav.domContentLoadedEventEnd : 0, load: nav ? nav.loadEventEnd : 0, domNodes: document.getElementsByTagName("*").length, scrollW: document.documentElement.scrollWidth, vw, overflowEls, docH: document.documentElement.scrollHeight, title: document.title };
    });
    const pm = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    results[name] = { path, status, loadMs, n, kb: +(bytes / 1024).toFixed(1), jsKb: +(js / 1024).toFixed(1), cssKb: +(css / 1024).toFixed(1), htmlKb: +(html / 1024).toFixed(1), imgKb: +(img / 1024).toFixed(1), fontKb: +(font / 1024).toFixed(1), otherKb: +(other / 1024).toFixed(1),
      fcp: Math.round(m.fcp), lcp: Math.round(m.lcp), lcpEl: m.lcpEl, cls: +m.cls.toFixed(4), clsAfterLoad: +m.clsAfterLoad.toFixed(4), shifts: m.shifts.slice(0, 6), tbt: Math.round(m.tbt), longTasks: m.longTasks.length, maxTask: Math.max(0, ...m.longTasks), scriptMs: Math.round(pm.ScriptDuration * 1000), taskMs: Math.round(pm.TaskDuration * 1000), layoutMs: Math.round(pm.LayoutDuration * 1000), heapMb: +(pm.JSHeapUsedSize / 1048576).toFixed(1), domNodes: m.domNodes, overflow: m.scrollW > m.vw + 1 ? m.scrollW - m.vw : 0, overflowEls: m.overflowEls, docH: m.docH, ttfb: Math.round(m.ttfb), title: m.title, errors: errors.filter((e) => !/wikimedia|ERR_FAILED|net::/.test(e)).slice(0, 5) };
    console.log(name, JSON.stringify({ lcp: results[name].lcp, cls: results[name].cls, tbt: results[name].tbt, kb: results[name].kb, js: results[name].jsKb, n, html: results[name].htmlKb, ov: results[name].overflow, err: results[name].errors.length }));
    if (phone) await page.screenshot({ path: `/home/claude/research/shots/performance/${mode}-${name.replace(/[^a-z0-9]+/gi, "_")}.png` });
    await ctx.close();
  }
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  await browser.close();
})();
