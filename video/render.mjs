// Usage: node render.mjs [composition ids...] [--stills=f1,f2]   Renders to out/.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const args = process.argv.slice(2);
const stills = (args.find((a) => a.startsWith("--stills=")) || "").slice(9).split(",").filter(Boolean).map(Number);
const ids = args.filter((a) => !a.startsWith("--"));
const browserExecutable = process.env.CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
fs.mkdirSync("out", { recursive: true });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  if (stills.length) {
    for (const frame of stills) await renderStill({ composition, serveUrl, frame, output: `out/${id}-${frame}.png`, browserExecutable });
  } else {
    const tmp = `out/${id}.part.mp4`;
    await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, x264Preset: "veryfast", outputLocation: tmp, browserExecutable, concurrency: 2, muted: true });
    fs.renameSync(tmp, `out/${id}.mp4`);
  }
  console.log("done", id);
}
