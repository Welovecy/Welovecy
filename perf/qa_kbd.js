const { chromium, BASE, phone, log, shot } = require("./qa_lib");
(async () => {
  const b = await chromium.launch();
  // Keyboard: desktop, tab through first 40 stops, record focus visibility
  for (const p of ["/", "/beaches", "/listing/cy-00011"]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
    const page = await ctx.newPage(); await page.route(/wikimedia|fonts\.g|openfreemap/, (r) => r.abort());
    await page.goto(BASE + p); await page.waitForTimeout(1500);
    const seq = []; let invisible = 0, hiddenFocus = 0;
    for (let i = 0; i < 35; i++) {
      await page.keyboard.press("Tab");
      const f = await page.evaluate(() => {
        const a = document.activeElement; if (!a || a === document.body) return null;
        const cs = getComputedStyle(a); const r = a.getBoundingClientRect();
        const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== "none");
        const offscreen = r.bottom < 0 || r.top > innerHeight || r.width === 0;
        const label = (a.getAttribute("aria-label") || a.textContent || a.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 28);
        return { t: a.tagName.toLowerCase(), label, ring, offscreen, cls: (a.className || "").toString().slice(0, 20) };
      });
      if (!f) { seq.push("BODY"); continue; }
      if (!f.ring) invisible++; if (f.offscreen) hiddenFocus++;
      seq.push(`${f.t}:${f.label}${f.ring ? "" : "[noring]"}${f.offscreen ? "[off]" : ""}`);
    }
    log(p, "focus without visible ring:", invisible, "offscreen:", hiddenFocus, "\n  ", seq.join(" > "));
    await ctx.close();
  }
  // Skip link works?
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(); await page.goto(BASE + "/beaches"); await page.waitForTimeout(800);
    await page.keyboard.press("Tab"); log("first tab:", await page.evaluate(() => document.activeElement.textContent + " visible=" + (document.activeElement.getBoundingClientRect().top >= 0)));
    await page.keyboard.press("Enter"); await page.waitForTimeout(300); log("after skip active:", await page.evaluate(() => document.activeElement.tagName + "#" + document.activeElement.id));
    await ctx.close();
  }
  // Aphrodite sheet focus trap with keyboard
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
    const page = await ctx.newPage(); await page.goto(BASE + "/beaches"); await page.waitForTimeout(1200);
    await page.locator("button.aph-fab").focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(800);
    const dlg = await page.evaluate(() => { const d = document.querySelector("[role=dialog]"); return d ? { modal: d.getAttribute("aria-modal"), label: d.getAttribute("aria-label") || d.getAttribute("aria-labelledby"), focusIn: d.contains(document.activeElement) } : null; });
    log("aph dialog:", JSON.stringify(dlg));
    const outs = [];
    for (let i = 0; i < 25; i++) { await page.keyboard.press("Tab"); outs.push(await page.evaluate(() => !!document.querySelector("[role=dialog]")?.contains(document.activeElement))); }
    log("aph focus stays in dialog over 25 tabs:", outs.every(Boolean), outs.filter((x) => !x).length, "escaped");
    await page.keyboard.press("Escape"); await page.waitForTimeout(500);
    log("focus returns to fab:", await page.evaluate(() => document.activeElement.className));
    await ctx.close();
  }
  // Menu sheet keyboard
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
    const page = await ctx.newPage(); await page.goto(BASE + "/beaches"); await page.waitForTimeout(1000);
    await page.locator("button.menubtn").focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(400);
    await page.keyboard.press("Tab"); log("menu first tab goes to:", await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 30) + " inSheet=" + !!document.querySelector("#sheet")?.contains(document.activeElement)));
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    log("menu Esc closes:", await page.locator("button.menubtn").getAttribute("aria-expanded"));
    await ctx.close();
  }
  // 200% text zoom (simulate with root font-size 200%) and 320px width reflow
  for (const p of ["/", "/listing/cy-00011", "/buses/stop/bus-10-3781", "/pharmacies-on-duty/famagusta", "/petrol"]) {
    const ctx = await b.newContext({ viewport: { width: 320, height: 700 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
    const page = await ctx.newPage(); await page.route(/wikimedia|fonts\.g|openfreemap/, (r) => r.abort());
    await page.goto(BASE + p); await page.waitForTimeout(1200);
    const ov320 = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.addStyleTag({ content: "html{font-size:200% !important}" }); await page.evaluate(() => { document.body.style.webkitTextSizeAdjust = "200%"; });
    await page.waitForTimeout(400);
    const z = await page.evaluate(() => { const vw = document.documentElement.clientWidth; const bad = []; for (const el of document.querySelectorAll("main *")) { const r = el.getBoundingClientRect(); if (r.right > vw + 2 && r.width) { bad.push(el.tagName + "." + (el.className || "").toString().slice(0, 25)); if (bad.length > 3) break; } } return { ov: document.documentElement.scrollWidth - vw, bad, rootFs: getComputedStyle(document.documentElement).fontSize, bodyFs: getComputedStyle(document.querySelector("main p") || document.body).fontSize }; });
    log("320px", p, "overflow:", ov320, "| root 200%:", JSON.stringify(z));
    await page.screenshot({ path: `/home/claude/research/shots/performance/zoom200${p.replace(/\//g, "_")}.png` });
    await ctx.close();
  }
  await b.close();
})();
