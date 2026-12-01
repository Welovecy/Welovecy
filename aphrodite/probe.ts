// Offline probe: call Aphrodite's tools directly. Usage: node probe.js <tool> '<json args>' ['<json ctx>']
import { runTool, pageContext, fixLinks, cardsFrom, TOOLS, AREA_LINES } from "@/lib/ask/tools";
const realFetch = globalThis.fetch;
// Offline: no live MET Norway calls (the weather tool falls back to "unavailable")
globalThis.fetch = (async (u: any, i: any) => { if (String(u).includes("api.met.no")) throw new Error("offline"); return realFetch(u, i); }) as any;
export { runTool, pageContext, fixLinks, cardsFrom, TOOLS, AREA_LINES };
if (require.main === module) {
  const [, , name, args = "{}", ctx = "{}"] = process.argv;
  (async () => {
    if (name === "page") { console.log(pageContext(args)); return; }
    if (name === "areas") { console.log(AREA_LINES); return; }
    if (name === "fix") { console.log(fixLinks(args)); return; }
    const out = await runTool(name, JSON.parse(args), JSON.parse(ctx));
    console.log(JSON.stringify(out, null, 1));
  })();
}
