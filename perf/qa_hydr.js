const { chromium, BASE, phone, log } = require("./qa_lib");
(async () => { const b = await chromium.launch();
 for (const p of ["/", "/", "/", "/beaches", "/pharmacies-on-duty/famagusta", "/listing/cy-00011", "/explore/events", "/petrol", "/weather", "/buses/stop/bus-10-3781"]) {
  const { ctx, page } = await phone(b, {}); const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(BASE + p); await page.waitForTimeout(4000); log(p, page.__errors.join(" | ").slice(0, 200) || "ok"); await ctx.close(); }
 // petrol fuel tabs
 const { ctx, page } = await phone(b, {}); await page.goto(BASE + "/petrol"); await page.waitForTimeout(1500);
 const tabs = page.locator("[role=tab]"); log("tabs:", await tabs.evaluateAll(t => t.map(x => x.textContent.trim() + ":" + x.getAttribute("aria-selected") + ":" + x.getAttribute("aria-controls"))));
 await tabs.nth(1).click(); await page.waitForTimeout(500);
 log("after tab2:", await tabs.evaluateAll(t => t.map(x => x.getAttribute("aria-selected"))), (await page.locator(".fuel, [class*=fuel]").first().innerText().catch(()=>"")).replace(/\s+/g," ").slice(0,200));
 await page.keyboard.press("ArrowRight"); await page.waitForTimeout(300); log("arrow key moves tab:", await tabs.evaluateAll(t => t.map(x => x.getAttribute("aria-selected"))));
 await b.close(); })();
