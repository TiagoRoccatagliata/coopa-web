// Regenera todos los videos de la landing.
//   npm run render:all            → todo
//   node scripts/render-all.mjs HeroLoop Paso1   → solo esas composiciones
// 1) Remotion renderiza un master H.264 casi sin pérdida en out/master/
// 2) ffmpeg genera MP4 (H.264 yuv420p +faststart, sin audio) y WebM (VP9),
//    subiendo el CRF de a poco hasta entrar en el peso objetivo.
// 3) El poster sale de un still JPG (calidad 82) de un frame representativo.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FFMPEG = process.env.FFMPEG || (fs.existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg");
const WEB = path.resolve("../src/assets/videos");
const OUT = path.resolve("out");
const MASTER = path.join(OUT, "master");

const JOBS = [
  { id: "HeroLoop", name: "hero-loop", dir: WEB, poster: 236, maxKB: 1500, crf: 23, webm: true, webmCrf: 33 },
  { id: "Paso1", name: "paso-1", dir: WEB, poster: 100, maxKB: 600, crf: 24, webm: true, webmCrf: 34 },
  { id: "Paso2", name: "paso-2", dir: WEB, poster: 30, maxKB: 600, crf: 24, webm: true, webmCrf: 34 },
  { id: "Paso3", name: "paso-3", dir: WEB, poster: 130, maxKB: 600, crf: 24, webm: true, webmCrf: 34 },
  { id: "Explicativo", name: "explicativo", dir: WEB, poster: 440, maxKB: 5000, crf: 22, webm: true, webmCrf: 32 },
  { id: "Vertical", name: "vertical", dir: OUT, poster: null, maxKB: 8000, crf: 21, webm: false },
];

const only = process.argv.slice(2);
const jobs = only.length ? JOBS.filter((j) => only.includes(j.id)) : JOBS;
for (const d of [WEB, OUT, MASTER]) fs.mkdirSync(d, { recursive: true });

const kb = (f) => Math.round(fs.statSync(f).size / 1024);
const ff = (args) => execFileSync(FFMPEG, ["-v", "error", "-y", ...args], { stdio: "inherit" });

const encode = (label, file, maxKB, startCrf, argsFor) => {
  let crf = startCrf;
  for (;;) {
    ff(argsFor(crf));
    const size = kb(file);
    if (size <= maxKB || crf >= startCrf + 14) {
      console.log(`  ${label}: ${size} KB (crf ${crf})${size > maxKB ? "  ⚠ supera el objetivo" : ""}`);
      return;
    }
    crf += 2;
  }
};

console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome");

for (const j of jobs) {
  console.log(`\n▶ ${j.id}`);
  const composition = await selectComposition({ serveUrl, id: j.id, puppeteerInstance: browser });
  const master = path.join(MASTER, `${j.name}.mp4`);
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 8,
    pixelFormat: "yuv420p",
    muted: true,
    outputLocation: master,
    puppeteerInstance: browser,
    imageFormat: "png",
    onProgress: ({ progress }) => process.stdout.write(`\r  render ${Math.round(progress * 100)}%   `),
  });
  process.stdout.write("\n");

  const mp4 = path.join(j.dir, `${j.name}.mp4`);
  encode("mp4 ", mp4, j.maxKB, j.crf, (crf) => [
    "-i", master, "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", String(crf),
    "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", "-g", "150", mp4,
  ]);
  if (j.webm) {
    const webm = path.join(j.dir, `${j.name}.webm`);
    encode("webm", webm, j.maxKB, j.webmCrf, (crf) => [
      "-i", master, "-an", "-c:v", "libvpx-vp9", "-crf", String(crf), "-b:v", "0", "-pix_fmt", "yuv420p",
      "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-g", "150", webm,
    ]);
  }
  if (j.poster !== null) {
    const poster = path.join(j.dir, `${j.name}-poster.jpg`);
    await renderStill({ composition, serveUrl, frame: j.poster, output: poster, imageFormat: "jpeg", jpegQuality: 82, puppeteerInstance: browser });
    console.log(`  poster: ${kb(poster)} KB (frame ${j.poster})`);
  }
}
await browser.close({ silent: true });
console.log("\nListo.");
