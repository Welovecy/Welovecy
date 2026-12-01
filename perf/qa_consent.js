const { chromium, BASE, phone, log, shot } = require("./qa_lib");
(async () => { const b = await chromium.launch();
 for (const p of ["/", "/beaches"]) { const { ctx, page } = await phone(b, { keepConsent: true });
  await page.goto(BASE + p); await page.waitForTimeout(3500);
  log(p, await page.evaluate(() => ["consent", "tabbar", "aph-fab", "install"].map((c) => { const e = document.querySelector("." + c); if (!e) return c + ": none"; const r = e.getBoundingClientRect(); const s=getComputedStyle(e); return `${c}: ${Math.round(r.top)}-${Math.round(r.bottom)} x${Math.round(r.left)}-${Math.round(r.right)} vis=${s.visibility} op=${s.opacity} z=${s.zIndex}`; }).join(" | ")));
  await shot(page, "qa-consent" + p.replace(/\//g, "_")); await ctx.close(); }
 await b.close(); })();
