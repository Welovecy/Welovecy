const { chromium, BASE, phone, log, shot } = require("./qa_lib");
(async () => {
  const b = await chromium.launch();
  // 1. Cookie banner on first visit
  {
    const { ctx, page } = await phone(b, { keepConsent: true });
    await page.goto(BASE + "/"); await page.waitForTimeout(1500);
    const banner = await page.locator(".consent").count();
    log("consent banner visible:", banner, await page.locator(".consent").innerText().catch(() => ""));
    await shot(page, "qa-consent");
    // Is the banner covering the tab bar / Aphrodite button?
    const rects = await page.evaluate(() => ["consent", "tabbar", "aph-fab"].map((c) => { const e = document.querySelector("." + c); if (!e) return c + ": none"; const r = e.getBoundingClientRect(); return `${c}: top ${Math.round(r.top)} bottom ${Math.round(r.bottom)} h ${Math.round(r.height)}`; }));
    log(rects.join(" | "));
    await page.locator(".consent .btn-ghost").click().catch((e) => log("ghost click fail", e.message));
    await page.waitForTimeout(500);
    log("after decline banner count:", await page.locator(".consent").count(), "stored:", await page.evaluate(() => localStorage.getItem("wlc-consent")));
    // cookie settings re-open
    await page.locator("footer button.linkbtn", { hasText: "Cookie settings" }).click().catch((e) => log("cookie settings click fail", e.message.slice(0, 80)));
    await page.waitForTimeout(500);
    log("cookie settings reopens banner:", await page.locator(".consent").count());
    log("errors:", page.__errors);
    await ctx.close();
  }
  // 2. Where am I at several points
  for (const [name, geo] of [["ayianapa", { latitude: 34.9877, longitude: 33.9986 }], ["paphos", { latitude: 34.7571, longitude: 32.4129 }], ["kyrenia-north", { latitude: 35.3364, longitude: 33.3199 }], ["london", { latitude: 51.5, longitude: -0.12 }], ["sea-off-larnaca", { latitude: 34.85, longitude: 33.75 }]]) {
    const { ctx, page } = await phone(b, { geo });
    await page.goto(BASE + "/"); await page.waitForTimeout(1200);
    const btn = page.locator("button.here-ask");
    log(name, "here button:", await btn.count());
    if (await btn.count()) {
      await btn.scrollIntoViewIfNeeded(); await btn.click(); await page.waitForTimeout(3000);
      const txt = (await page.locator("section.here").innerText().catch(() => "NO SECTION")).replace(/\s+/g, " ");
      log(name, "=>", txt.slice(0, 300));
      await page.locator("section.here").screenshot({ path: `/home/claude/research/shots/performance/qa-here-${name}.png` }).catch(() => {});
    }
    log("errors:", page.__errors);
    await ctx.close();
  }
  // 3. Geolocation denied
  {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/"); await page.waitForTimeout(1000);
    await page.locator("button.here-ask").click(); await page.waitForTimeout(3000);
    log("denied =>", (await page.locator("section.here").innerText().catch(() => "none")).replace(/\s+/g, " "));
    await ctx.close();
  }
  // 4. Home ask box + Aphrodite sheet + error state
  {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/"); await page.waitForTimeout(1500);
    const inp = page.locator(".hask-box input, .hask-box textarea").first();
    await inp.fill("Where is the nearest pharmacy open tonight in Ayia Napa?");
    await page.locator(".hask-box button[type=submit]").click();
    await page.waitForTimeout(4000);
    const sheet = page.locator(".aph, [role=dialog]");
    log("aph sheet count:", await sheet.count(), "dialog:", await page.locator("[role=dialog]").count());
    log("aph text:", (await page.locator(".aph, [role=dialog]").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 400));
    await shot(page, "qa-aph-error");
    // focus inside sheet?
    log("active element:", await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + "." + a.className + " " + (a.getAttribute("aria-label") || "") : ""; }));
    // close with Escape
    await page.keyboard.press("Escape"); await page.waitForTimeout(600);
    log("after Esc dialog visible:", await page.locator("[role=dialog]").isVisible().catch(() => false));
    log("errors:", page.__errors);
    await ctx.close();
  }
  // 5. FAB opens Aphrodite on an inner page; chips
  {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/listing/cy-00011"); await page.waitForTimeout(1500);
    await page.locator("button.aph-fab").click(); await page.waitForTimeout(1200);
    await shot(page, "qa-aph-open-listing");
    log("sheet text listing:", (await page.locator("[role=dialog]").first().innerText().catch(() => "no dialog")).replace(/\s+/g, " ").slice(0, 400));
    // background scroll locked?
    const before = await page.evaluate(() => scrollY); await page.mouse.wheel(0, 600); await page.waitForTimeout(300);
    log("bg scroll moved while sheet open:", (await page.evaluate(() => scrollY)) - before);
    await ctx.close();
  }
  // 6. Theme toggle + menu
  {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/beaches"); await page.waitForTimeout(1200);
    const tbtn = page.locator("header .tools button.iconbtn").first();
    log("theme btn label:", await tbtn.getAttribute("aria-label"));
    await tbtn.click(); await page.waitForTimeout(400);
    log("data-theme after click:", await page.evaluate(() => document.documentElement.getAttribute("data-theme")), "label:", await tbtn.getAttribute("aria-label"));
    await shot(page, "qa-dark-beaches");
    await page.reload(); await page.waitForTimeout(800);
    log("theme persists after reload:", await page.evaluate(() => document.documentElement.getAttribute("data-theme")));
    const mb = page.locator("button.menubtn");
    await mb.click(); await page.waitForTimeout(500);
    log("menu expanded:", await mb.getAttribute("aria-expanded"), "sheet hidden:", await page.locator("#sheet").getAttribute("hidden"));
    await shot(page, "qa-menu-open");
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    log("menu after Esc expanded:", await mb.getAttribute("aria-expanded"));
    await mb.click().catch(() => {}); await page.waitForTimeout(300);
    await page.locator("#sheet a", { hasText: "Buses" }).click().catch((e) => log("menu link click fail", e.message.slice(0, 80)));
    await page.waitForTimeout(1500);
    log("after menu link url:", page.url(), "menu expanded:", await mb.getAttribute("aria-expanded"));
    // tabbar active state
    await page.locator("nav.tabbar a", { hasText: "Saved" }).click(); await page.waitForTimeout(1200);
    log("tabbar aria-current:", await page.evaluate(() => [...document.querySelectorAll("nav.tabbar a")].map((a) => a.textContent + ":" + (a.getAttribute("aria-current") || "-")).join(" ")));
    log("errors:", page.__errors);
    await ctx.close();
  }
  await b.close();
})();
