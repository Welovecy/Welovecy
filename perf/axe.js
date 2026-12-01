// axe-core on every page type, phone light + phone dark; plus structural checks (headings, landmarks, alt, focus visibility)
const { chromium } = require("playwright");
const fs = require("fs");
const URLS = require("./urls");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const out = {};
(async () => {
  const b = await chromium.launch();
  for (const scheme of ["light", "dark"]) {
    for (const [name, path] of URLS) {
      if (scheme === "dark" && !["home", "beach listing", "hotel listing", "place", "buses index", "bus stop", "petrol", "pharmacies district", "explore", "updates list", "search", "eat-drink cuisine", "quiz", "weather index", "listing around", "guide"].includes(name)) continue;
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: scheme, reducedMotion: "reduce" });
      await ctx.addInitScript(() => { try { localStorage.setItem("wlc-consent", "no"); } catch {} });
      const page = await ctx.newPage();
      await page.route(/wikimedia\.org|fonts\.g|openfreemap/, (r) => r.abort());
      try { await page.goto("http://localhost:3203" + path, { waitUntil: "load", timeout: 60000 }); } catch (e) { console.log("goto fail", path); }
      await page.waitForTimeout(1500);
      await page.addScriptTag({ content: AXE });
      const res = await page.evaluate(async () => {
        const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, ex: v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " :: " + (n.failureSummary || "").split("\n").slice(1, 2).join("").slice(0, 140)) }));
      });
      const struct = await page.evaluate(() => {
        const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter((h) => h.offsetParent !== null || h.getClientRects().length);
        const levels = hs.map((h) => +h.tagName[1]);
        const skips = []; for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) skips.push(`h${levels[i - 1]}->h${levels[i]} "${hs[i].textContent.trim().slice(0, 30)}"`);
        const imgsNoAlt = [...document.images].filter((i) => !i.hasAttribute("alt")).length;
        const smallTargets = [...document.querySelectorAll("a,button,input,select,[role=button]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24) && getComputedStyle(e).display !== "inline"; }).length;
        return { h1: levels.filter((l) => l === 1).length, skips: skips.slice(0, 4), imgsNoAlt, landmarks: { main: document.querySelectorAll("main").length, nav: document.querySelectorAll("nav").length, header: document.querySelectorAll("header").length, footer: document.querySelectorAll("footer").length }, live: document.querySelectorAll("[aria-live],[role=status],[role=alert]").length, smallTargets, lang: document.documentElement.lang };
      });
      out[`${scheme}|${name}`] = { path, violations: res, struct };
      console.log(scheme, name, res.map((v) => `${v.id}(${v.impact},${v.n})`).join(" "), JSON.stringify(struct));
      await ctx.close();
    }
  }
  fs.writeFileSync("/home/claude/research/perf/axe.json", JSON.stringify(out, null, 1));
  await b.close();
})();
