const { chromium, BASE, phone, log, shot } = require("./qa_lib");
(async () => { const b = await chromium.launch(); const { ctx, page } = await phone(b, { geo: { latitude: 34.9877, longitude: 33.9986 } });
 await page.goto(BASE + "/beaches"); await page.waitForTimeout(2000);
 const n = () => page.evaluate(() => [...document.querySelectorAll("main ul")].map(u => u.className + ":" + u.children.length).join(" "));
 log("lists:", await n());
 for (const c of ["Blue Flag", "Kids' playground", "Wheelchair access"]) { await page.locator("main button.chip", { hasText: c }).first().click(); await page.waitForTimeout(700); log(c, await n(), (await page.locator("main").innerText()).match(/\d+ beach[^\n]*/g)?.slice(0,3)); }
 await page.locator("main button.chip", { hasText: "Paphos" }).first().click(); await page.waitForTimeout(700); log("Paphos", await n());
 await page.locator("main button", { hasText: "Near me" }).first().click(); await page.waitForTimeout(3000); log("near me", await n());
 log(await page.evaluate(() => [...document.querySelectorAll("main ul.rows li")].slice(0,4).map(l => l.innerText.replace(/\s+/g," ").slice(0,80))));
 await page.locator("main button", { hasText: "Which beach is calmest today?" }).first().click(); await page.waitForTimeout(1500);
 log("chip question opens aph:", await page.locator("[role=dialog]").isVisible().catch(()=>false));
 log("errors", page.__errors); await b.close(); })();
