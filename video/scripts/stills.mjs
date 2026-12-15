// Uso: node scripts/stills.mjs <outDir> Comp:f1,f2,... [Comp:...]
// Renderiza stills de verificación (bundle único).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, ...specs] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome");
for (const spec of specs) {
  const [id, list] = spec.split(":");
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
  for (const fr of list.split(",")) {
    const frame = Number(fr);
    const output = path.join(outDir, `${id}-${String(frame).padStart(4, "0")}.jpg`);
    await renderStill({ composition, serveUrl, frame, output, imageFormat: "jpeg", jpegQuality: 88, puppeteerInstance: browser });
    console.log(output);
  }
}
await browser.close({ silent: true });
