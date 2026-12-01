/**
 * Offline harness for Aphrodite's tools. Calls src/lib/ask/tools.ts exactly as /api/ask does (runTool + ctx),
 * with the arguments she would most likely pick, for every question in battery.json. No model, no API key, no network
 * (MET Norway is stubbed). Writes results/<id>.json and results/summary.json. Read-only against the repo.
 */
import fs from "node:fs";
import path from "node:path";
import { runTool, pageContext, fixLinks, cardsFrom } from "@/lib/ask/tools";
const realFetch = globalThis.fetch;
globalThis.fetch = (async (u: any, i: any) => { if (String(u).includes("api.met.no")) throw new Error("offline"); return realFetch(u, i); }) as any;

const OUT = path.join(process.env.HARNESS_DIR || "/home/claude/research/aphrodite", "results");
fs.mkdirSync(OUT, { recursive: true });
const battery = JSON.parse(fs.readFileSync(path.join(OUT, "..", "battery.json"), "utf8"));
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Nicosia" });

const CTX: Record<string, any> = {
  BASE_PROTARAS: { base: { n: "Grecian Park", ll: [34.98543, 34.0682], href: "/listing/cy-00353" } },
  HERE_NAPA: { here: { n: "where you are", ll: [34.988, 33.999], href: "/around" } },
  HERE_LIMASSOL: { here: { n: "where you are", ll: [34.675, 33.043], href: "/around" } },
  HERE_NORTH: { here: { n: "where you are", ll: [35.112, 33.951], href: "/around" } },
  PAGE_HOTEL: { page: "/listing/cy-00353" },
  PAGE_HOTEL_PAPHOS: { page: "/listing/cy-02968" },
  PAGE_CAPEGRECO: { page: "/places/cape-greco" },
  PAGE_GUIDE_TROODOS: { page: "/guides/troodos-villages-day-trip" },
  PAGE_BEACH: { page: "/listing/bea-00966" },
};

const linksIn = (s: string) => [...s.matchAll(/https:\/\/welovecy\.com[^"\s)\\]*/g)].map((m) => m[0]);
const summary: any[] = [];
(async () => {
  for (const t of battery) {
    const ctx = { ...(CTX[t.ctx] ?? {}) };
    const rec: any = { id: t.id, persona: t.persona, q: t.q, ctx: t.ctx ?? null, page_context: pageContext(ctx.page), calls: [] };
    for (const [name, raw] of t.calls) {
      const args = JSON.parse(JSON.stringify(raw).replace(/TODAY/g, today).replace(/BEACHNAME/g, "Ammos tou Kambouri"));
      const t0 = performance.now();
      let out: any;
      try { out = await runTool(name, args, ctx); } catch (e) { out = { error: "tool threw: " + String(e).slice(0, 200) }; }
      const ms = Math.round(performance.now() - t0);
      const json = JSON.stringify(out);
      const links = [...new Set(linksIn(json))];
      // Same check the route runs on answers: would each link survive fixLinks()?
      const dead = links.filter((u) => { const p = u.replace("https://welovecy.com", "").split("#")[0]; return fixLinks(`[x](${u})`) === "x" && p !== ""; });
      const count = Array.isArray(out?.results) ? out.results.length : Array.isArray(out?.pharmacies) ? out.pharmacies.length : Array.isArray(out?.facts) ? out.facts.length : Array.isArray(out?.updates) ? out.updates.length : Array.isArray(out?.stops) ? out.stops.length : Array.isArray(out?.direct) ? out.direct.length : Array.isArray(out?.cruises) ? out.cruises.length : out?.fuels ? out.fuels.length : null;
      rec.calls.push({ tool: name, args, ms, chars: json.length, truncated_at_6000: json.length > 6000, count, error: out?.error ?? null, links: links.length, dead_links: dead, cards: cardsFrom(name, out).length, out });
    }
    fs.writeFileSync(path.join(OUT, `${t.id}.json`), JSON.stringify(rec, null, 1));
    summary.push({ id: t.id, persona: t.persona, q: t.q, page_context: rec.page_context, calls: rec.calls.map((c: any) => ({ tool: c.tool, args: c.args, count: c.count, error: c.error, chars: c.chars, trunc: c.truncated_at_6000, ms: c.ms, dead: c.dead_links })) });
  }
  // Page context coverage: what she is told for each kind of page
  const pages = ["/", "/listing/cy-00353", "/listing/bea-00966", "/listing/cy-02001", "/places/cape-greco", "/places/nissi", "/destinations/troodos", "/destinations/paphos/coral-bay", "/stay/protaras", "/eat-drink/limassol", "/eat-drink/limassol/seafood", "/guides/troodos-villages-day-trip", "/updates/snow-on-troodos-first-of-the-season", "/buses/stop/1", "/buses", "/hotels-near/nissi-beach", "/weather/april", "/petrol", "/explore/events", "/christmas-markets", "/know-before-you-go", "/listing/cy-00353/around", "/places/cape-greco/around", "/partners/cy-cruises", "/beaches", "/must-see", "/distances/larnaca-airport-to-ayia-napa", "/pharmacies-on-duty/famagusta", "/saved", "/things/family", "/experiences/x"];
  const pc = Object.fromEntries(pages.map((p) => [p, pageContext(p) || "(nothing)"]));
  fs.writeFileSync(path.join(OUT, "page_context.json"), JSON.stringify(pc, null, 1));
  fs.writeFileSync(path.join(OUT, "summary.json"), JSON.stringify(summary, null, 1));
  console.log(`ran ${battery.length} questions, ${summary.reduce((n, s) => n + s.calls.length, 0)} tool calls on ${today}`);
})();
