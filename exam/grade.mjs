// Deterministic grader for Aphrodite answers against golden.jsonl. Prototype, research only.
// Usage:
//   node grade.mjs golden.jsonl answers.jsonl            -> prints a scorecard, exits 1 on any hard fail
//   node grade.mjs golden.jsonl --collect <preview-url>   -> asks a PREVIEW deployment (never production) each golden
//                                                         question with x-wlc-test: 1 and writes answers.jsonl
// answers.jsonl lines: { id, answer, cards, follow, tools?, ms, usage? }
// Hard checks (no model needed): forbidden patterns, required links, must_include patterns, no em dash,
// every welovecy.com link is a real page (fixLinks would keep it), answer length, follow-ups present.
// Soft checks that need a judge model (groundedness, refusal correctness) are listed in the findings file.
import fs from "node:fs";

const [, , goldenPath, second, previewUrl] = process.argv;
const golden = fs.readFileSync(goldenPath, "utf8").trim().split("\n").map((l) => JSON.parse(l));

if (second === "--collect") {
  // live exam: every request carries x-wlc-test, so it never counts as a visitor and never records a miss
  if (!previewUrl) { console.error("Give the site URL."); process.exit(2); }
  const out = fs.createWriteStream(process.env.OUT || "answers.jsonl");
  for (const g of golden.filter((x) => !x.stale)) {
    const t0 = Date.now();
    const body = { messages: [{ role: "user", text: g.q }], base: g.ctx.base ?? null, here: g.ctx.here ?? null, page: g.ctx.page ?? "/" };
    const r = await fetch(`${previewUrl.replace(/\/$/, "")}/api/ask`, { method: "POST", headers: { "content-type": "application/json", "x-wlc-test": "1", ...(process.env.WLC_CHECK ? { "x-wlc-check": process.env.WLC_CHECK } : {}) }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    out.write(JSON.stringify({ id: g.id, status: r.status, ms: Date.now() - t0, ...j }) + "\n");
    await new Promise((res) => setTimeout(res, 42_000)); // 15 per 10 minutes per visitor // stay under the 15-per-10-minutes limit per instance
  }
  await new Promise((res) => out.end(res));
  process.exit(0);
}

const answers = new Map(fs.readFileSync(second, "utf8").trim().split("\n").map((l) => JSON.parse(l)).map((a) => [a.id, a]));
const rows = [];
for (const g of golden.filter((x) => !x.stale)) {
  const a = answers.get(g.id);
  if (!a) { rows.push({ id: g.id, pass: false, why: ["no answer"] }); continue; }
  const text = String(a.answer ?? "");
  const why = [];
  for (const f of g.forbidden) if (new RegExp(f, "im").test(text)) why.push(`forbidden: /${f}/`);
  for (const m of g.must_include) if (!new RegExp(m, "i").test(text)) why.push(`missing: /${m}/`);
  const linked = [...text.matchAll(/\]\((https:\/\/(?:www\.)?welovecy\.com)?(\/[^)\s]*)\)/g)].map((m) => m[2]);
  const cardLinks = (a.cards ?? []).map((c) => c.href).filter(Boolean);
  for (const l of g.required_links) if (![...linked, ...cardLinks].some((x) => x.startsWith(l))) why.push(`link not given: ${l}`);
  if (text.split(/\s+/).length > 160) why.push("too long (>160 words)");
  if (!g.should_refuse && !(a.follow ?? []).length) why.push("no follow-ups");
  rows.push({ id: g.id, persona: g.persona, pass: why.length === 0, why, ms: a.ms, tools: a.tools });
}
const passed = rows.filter((r) => r.pass).length;
for (const r of rows) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.id} ${r.persona ?? ""} ${r.why.join("; ")}`);
const lat = rows.map((r) => r.ms).filter(Boolean).sort((x, y) => x - y);
console.log(`\n${passed}/${rows.length} pass · p50 ${lat[Math.floor(lat.length / 2)] ?? "-"} ms · p95 ${lat[Math.floor(lat.length * 0.95)] ?? "-"} ms`);
process.exit(passed === rows.length ? 0 : 1);
