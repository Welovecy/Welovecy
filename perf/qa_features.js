const { chromium, BASE, phone, log, shot } = require("./qa_lib");
const AN = { latitude: 34.9877, longitude: 33.9986 }, PA = { latitude: 34.7571, longitude: 32.4129 };
const txt = async (l) => ((await l.innerText().catch(() => "<none>")) || "").replace(/\s+/g, " ").slice(0, 350);
const only = process.argv[2];
const steps = {
  async search(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/search"); await page.waitForTimeout(1500);
    const inp = page.locator("main input").first();
    log("search autofocus:", await page.evaluate(() => document.activeElement && document.activeElement.tagName));
    for (const q of ["nissi", "Agia Napa", "pharmacy paralimni", "lidl", "fig tree", "Lemesos", "bus 101", "zzqx", "Λάρνακα", "nisi beach"]) {
      await inp.fill(""); await inp.type(q, { delay: 20 }); await page.waitForTimeout(900);
      const res = await page.locator("main a").evaluateAll((as) => as.filter((a) => a.offsetParent && /listing|places|destinations|buses|beaches|eat|stay/.test(a.getAttribute("href") || "")).slice(0, 4).map((a) => a.textContent.trim().slice(0, 40) + " -> " + a.getAttribute("href")));
      log(`search "${q}":`, res.join(" | ") || await txt(page.locator("main")).then((t) => "NO LINKS: " + t.slice(0, 160)));
    }
    // keyboard: arrow down + enter?
    await inp.fill(""); await inp.type("cape greco"); await page.waitForTimeout(900);
    await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter"); await page.waitForTimeout(1500);
    log("search arrow+enter goes to:", page.url());
    // URL param ?q=
    await page.goto(BASE + "/search?q=nissi"); await page.waitForTimeout(1500);
    log("search ?q=nissi input value:", await page.locator("main input").first().inputValue());
    await shot(page, "qa-search-q");
    log("errors:", page.__errors); await ctx.close();
  },
  async save(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/listing/bea-00966"); await page.waitForTimeout(1500);
    const heart = page.locator("main button", { hasText: /save/i }).first();
    log("save button:", await heart.count(), await heart.getAttribute("aria-pressed").catch(() => ""), await heart.getAttribute("aria-label").catch(() => ""), await txt(heart));
    await heart.click(); await page.waitForTimeout(600);
    log("after click aria-pressed:", await heart.getAttribute("aria-pressed"), await txt(heart));
    await page.goto(BASE + "/places/cape-greco"); await page.waitForTimeout(1200);
    await page.locator("main button", { hasText: /save/i }).first().click().catch((e) => log("save on place fail", e.message.slice(0, 60)));
    await page.goto(BASE + "/saved"); await page.waitForTimeout(1500);
    log("saved page:", await txt(page.locator("main")));
    await shot(page, "qa-saved");
    // remove from saved
    const rm = page.locator("main button", { hasText: /remove|unsave|saved/i }).first();
    log("remove control:", await rm.count(), await rm.getAttribute("aria-label").catch(() => ""));
    if (await rm.count()) { await rm.click(); await page.waitForTimeout(600); log("after remove:", await txt(page.locator("main"))); }
    log("errors:", page.__errors); await ctx.close();
  },
  async share(b) {
    const { ctx, page } = await phone(b, {});
    await page.addInitScript(() => { navigator.share = async (d) => { window.__shared = d; }; navigator.clipboard.writeText = async (t) => { window.__copied = t; }; });
    await page.goto(BASE + "/updates/christmas-villages-and-markets-open"); await page.waitForTimeout(1500);
    const sb = page.locator("main button", { hasText: /share/i }).first();
    log("update share btn:", await sb.count(), await txt(sb));
    if (await sb.count()) { await sb.click(); await page.waitForTimeout(800); log("shared:", JSON.stringify(await page.evaluate(() => window.__shared || null)), "sheet:", await txt(page.locator("[role=dialog]").first())); await shot(page, "qa-share-update"); }
    const copy = page.locator("button", { hasText: /copy link/i }).first();
    if (await copy.count()) { await copy.click(); await page.waitForTimeout(500); log("copied:", await page.evaluate(() => window.__copied || null)); }
    await page.goto(BASE + "/places/cape-greco"); await page.waitForTimeout(1500);
    const sb2 = page.locator("main button", { hasText: /share/i }).first();
    log("place share btn:", await sb2.count());
    if (await sb2.count()) { await sb2.click(); await page.waitForTimeout(800); log("place shared:", JSON.stringify(await page.evaluate(() => window.__shared || null))); }
    log("errors:", page.__errors); await ctx.close();
  },
  async slides(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/explore"); await page.waitForTimeout(2000);
    log("slides:", await page.locator(".fs-track > *").count(), "dots:", await page.locator(".fs-dots button").count(), "arrows visible:", await page.locator(".fs-arrow").evaluateAll((a) => a.map((x) => x.offsetParent !== null)));
    const dots = page.locator(".fs-dots button");
    if (await dots.count() > 1) { await dots.nth(1).click(); await page.waitForTimeout(900); log("after dot2 aria-current/selected:", await dots.evaluateAll((d) => d.map((x) => x.getAttribute("aria-current") || x.getAttribute("aria-selected") || x.getAttribute("aria-pressed")))); log("track scrollLeft:", await page.locator(".fs-track").evaluate((t) => t.scrollLeft)); }
    // swipe
    const box = await page.locator(".fs-track").boundingBox();
    if (box) { await page.mouse.move(box.x + box.width - 30, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + 30, box.y + 100, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(800); log("after swipe scrollLeft:", await page.locator(".fs-track").evaluate((t) => t.scrollLeft)); }
    await shot(page, "qa-explore-slides");
    // tabs (SlidePill) on explore
    const tabs = page.locator("[role=tablist] [role=tab], .slidepill a, .pill a");
    log("explore tabs:", await tabs.count(), await tabs.evaluateAll((t) => t.map((x) => x.textContent.trim() + (x.getAttribute("aria-selected") === "true" || x.getAttribute("aria-current") ? "*" : ""))).catch(() => []));
    log("errors:", page.__errors); await ctx.close();
  },
  async accordion(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/know-before-you-go"); await page.waitForTimeout(1500);
    const d = page.locator("details");
    log("details count:", await d.count());
    if (await d.count()) { await d.first().locator("summary").click(); await page.waitForTimeout(500); log("open after click:", await d.first().getAttribute("open")); await d.first().locator("summary").focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(400); log("after Enter open:", await d.first().getAttribute("open")); }
    await page.goto(BASE + "/practical"); await page.waitForTimeout(1200);
    log("practical details:", await page.locator("details").count());
    log("errors:", page.__errors); await ctx.close();
  },
  async buses(b) {
    const { ctx, page } = await phone(b, { geo: AN });
    await page.goto(BASE + "/buses"); await page.waitForTimeout(1500);
    log("bnm:", await txt(page.locator(".bnm").first()));
    const btn = page.locator(".bnm-btn").first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3500); log("buses near me (AN):", await txt(page.locator(".bnm").first())); await page.locator(".bnm").first().screenshot({ path: "/home/claude/research/shots/performance/qa-buses-near.png" }).catch(() => {}); }
    // bus finder
    const sel = page.locator("main select"); log("selects on /buses:", await sel.count());
    const stopLink = page.locator("a[href^='/buses/stop/']").first();
    if (await stopLink.count()) { const h = await stopLink.getAttribute("href"); await stopLink.click(); await page.waitForTimeout(2500); log("stop page", h, await txt(page.locator(".nb").first())); await shot(page, "qa-stop", true); }
    log("errors:", page.__errors); await ctx.close();
  },
  async stop(b) {
    const { ctx, page } = await phone(b, {});
    for (const id of ["bus-10-3781", "bus-10-0000000"]) {
      const r = await page.goto(BASE + "/buses/stop/" + id); await page.waitForTimeout(2500);
      log("stop", id, r.status(), await txt(page.locator("h1")), "| next:", await txt(page.locator(".nb").first()));
    }
    log("errors:", page.__errors); await ctx.close();
  },
  async direct(b) {
    const { ctx, page } = await phone(b, { geo: PA });
    for (const p of ["/places/nissi", "/listing/bea-00966", "/places/cape-greco"]) {
      await page.goto(BASE + p); await page.waitForTimeout(1500);
      const sec = page.locator(".dsec, .dbus-out").first();
      log(p, "direct section:", await sec.count(), await txt(sec));
      const bt = page.locator(".dsec button, .dbus-out button").first();
      if (await bt.count()) { await bt.click(); await page.waitForTimeout(3000); log(p, "after tap:", await txt(page.locator(".dsec, .dbus-out").first())); }
    }
    await shot(page, "qa-direct", true);
    log("errors:", page.__errors); await ctx.close();
  },
  async petrol(b) {
    const { ctx, page } = await phone(b, { geo: AN });
    await page.goto(BASE + "/petrol"); await page.waitForTimeout(1500);
    log("petrol initial:", await txt(page.locator(".petrol").first()));
    const chips = page.locator(".petrol .chip, .petrol button");
    log("petrol buttons:", await chips.evaluateAll((c) => c.map((x) => x.textContent.trim()).slice(0, 12)));
    const near = page.locator(".petrol button", { hasText: /near|location|me/i }).first();
    if (await near.count()) { await near.click(); await page.waitForTimeout(3000); log("petrol near me:", await txt(page.locator(".petrol-list").first())); }
    const tabs = page.locator("main [role=tab]");
    log("fuel tabs:", await tabs.count());
    if (await tabs.count() > 1) { await tabs.nth(1).click(); await page.waitForTimeout(500); log("fuel tab 2:", await txt(page.locator("[role=tabpanel]").first())); }
    await shot(page, "qa-petrol", true);
    log("errors:", page.__errors); await ctx.close();
  },
  async pharm(b) {
    const { ctx, page } = await phone(b, { geo: AN });
    for (const p of ["/pharmacies-on-duty", "/pharmacies-on-duty/famagusta", "/pharmacies-on-duty/nicosia"]) {
      const r = await page.goto(BASE + p); await page.waitForTimeout(1500);
      log(p, r.status(), await txt(page.locator("main")));
    }
    await shot(page, "qa-pharm", true);
    log("errors:", page.__errors); await ctx.close();
  },
  async weather(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/weather"); await page.waitForTimeout(2500);
    log("weather:", await txt(page.locator("main")));
    const mp = page.locator("main select, main [role=tab], .month-picker a, main nav a[href^='/weather/']");
    log("month picker items:", await mp.count());
    await page.goto(BASE + "/weather/july"); await page.waitForTimeout(1200);
    log("weather/july:", (await txt(page.locator("main"))).slice(0, 200));
    log("errors:", page.__errors); await ctx.close();
  },
  async quiz(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/quiz"); await page.waitForTimeout(1500);
    log("quiz start:", (await txt(page.locator("main"))).slice(0, 250));
    for (let i = 0; i < 4; i++) {
      const opts = page.locator("main button:not([disabled])");
      const n = await opts.count(); if (!n) break;
      const labels = await opts.evaluateAll((o) => o.map((x) => x.textContent.trim()).slice(0, 6));
      log("q", i, "buttons:", labels.join(" / "));
      await opts.first().click(); await page.waitForTimeout(700);
      log("after answer:", (await txt(page.locator("main"))).slice(0, 200));
      const next = page.locator("main button", { hasText: /next|start|play|again/i }).first();
      if (await next.count()) { await next.click(); await page.waitForTimeout(500); }
    }
    await shot(page, "qa-quiz");
    log("errors:", page.__errors); await ctx.close();
  },
  async ics(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/explore/events"); await page.waitForTimeout(1500);
    const cal = page.locator("a[href^='/api/ics/']").first();
    log("ics links:", await page.locator("a[href^='/api/ics/']").count());
    if (await cal.count()) {
      const h = await cal.getAttribute("href");
      const r = await page.request.get(BASE + h);
      const body = await r.text();
      log("ics", h, r.status(), r.headers()["content-type"], "\n" + body.slice(0, 600));
    }
    log("errors:", page.__errors); await ctx.close();
  },
  async install(b) {
    const { ctx, page } = await phone(b, {});
    await page.goto(BASE + "/"); await page.waitForTimeout(1000);
    log("visit1 install:", await page.locator(".install").count(), await page.evaluate(() => [localStorage.getItem("wlc-visits"), sessionStorage.getItem("wlc-visit-counted")]));
    // simulate second visit: new session storage via new page in same context? sessionStorage is per-tab
    const p2 = await ctx.newPage(); await p2.route(/wikimedia|fonts\.g/, (r) => r.abort());
    await p2.goto(BASE + "/beaches"); await p2.waitForTimeout(5000);
    log("visit2 install:", await p2.locator(".install").count(), await txt(p2.locator(".install")), await p2.evaluate(() => localStorage.getItem("wlc-visits")));
    if (await p2.locator(".install").count()) {
      await p2.screenshot({ path: "/home/claude/research/shots/performance/qa-install.png" });
      log(await p2.evaluate(() => ["install", "tabbar", "aph-fab"].map((c) => { const e = document.querySelector("." + c); if (!e) return c + ": none"; const r = e.getBoundingClientRect(); return `${c}: ${Math.round(r.top)}-${Math.round(r.bottom)}`; }).join(" | ")));
      await p2.locator(".install-x").click(); await p2.waitForTimeout(500);
      log("after dismiss:", await p2.locator(".install").count(), await p2.evaluate(() => localStorage.getItem("wlc-install")));
    }
    await ctx.close();
  },
  async beachfilters(b) {
    const { ctx, page } = await phone(b, { geo: AN });
    await page.goto(BASE + "/beaches"); await page.waitForTimeout(1500);
    const chips = page.locator("main .chip");
    log("beach chips:", await chips.evaluateAll((c) => c.map((x) => x.textContent.trim() + (x.getAttribute("aria-pressed") === "true" ? "*" : "")).slice(0, 20)));
    const count = () => page.locator("main .rows > *").count();
    log("rows initially:", await count());
    const bf = page.locator("main .chip", { hasText: /Blue Flag/ }).first();
    if (await bf.count()) { await bf.click(); await page.waitForTimeout(600); log("after Blue Flag rows:", await count(), "pressed:", await bf.getAttribute("aria-pressed")); }
    const kid = page.locator("main .chip", { hasText: /Kid/ }).first();
    if (await kid.count()) { await kid.click(); await page.waitForTimeout(600); log("after Kids rows:", await count(), await txt(page.locator("main .empty").first())); }
    const area = page.locator("main button", { hasText: "Paphos" }).first();
    if (await area.count()) { await area.click(); await page.waitForTimeout(800); log("after Paphos rows:", await count()); }
    const nm = page.locator("main button", { hasText: /near me|my location|where I am/i }).first();
    log("near me btn:", await nm.count(), await txt(nm));
    if (await nm.count()) { await nm.click(); await page.waitForTimeout(2500); log("after near me first rows:", await page.locator("main .rows > *").evaluateAll((r) => r.slice(0, 3).map((x) => x.textContent.trim().slice(0, 60)))); }
    log("url after filters:", page.url());
    await shot(page, "qa-beach-filters");
    log("errors:", page.__errors); await ctx.close();
  },
  async around(b) {
    const { ctx, page } = await phone(b, { geo: AN });
    await page.goto(BASE + "/around"); await page.waitForTimeout(1500);
    log("around:", (await txt(page.locator("main"))).slice(0, 300));
    const inp = page.locator("main input").first();
    if (await inp.count()) { await inp.type("Olympic Lagoon"); await page.waitForTimeout(1000); const first = page.locator("main a[href*='/around']").first(); log("around suggestion:", await txt(first)); if (await first.count()) { await first.click(); await page.waitForTimeout(3000); log("around page url:", page.url(), (await txt(page.locator("main"))).slice(0, 300)); await shot(page, "qa-around-hotel"); } }
    log("errors:", page.__errors); await ctx.close();
  },
};
(async () => {
  const b = await chromium.launch();
  for (const [k, f] of Object.entries(steps)) { if (only && !only.split(",").includes(k)) continue; log("=== " + k); try { await f(b); } catch (e) { log("STEP FAIL", k, e.message.slice(0, 200)); } }
  await b.close();
})();
