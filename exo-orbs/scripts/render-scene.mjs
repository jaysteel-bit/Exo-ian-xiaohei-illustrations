#!/usr/bin/env node
// node scripts/render-scene.mjs scene.json [--svg out.svg] [--png out.png]
// Validates a scene spec and renders it. PNG needs playwright-core + a Chromium/Chrome (see qa-explainer.mjs).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderScene, defsSvg } from "./lib/scene.mjs";
import { fontFaceCss, HAND_STACK } from "./lib/fonts.mjs";
import { launch } from "./lib/browser.mjs";
import { typeError, TYPES, TYPE_CONFIG, BORDER_PX, borderPx, isGradient } from "./lib/types.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith("--"));
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (!specPath) { console.error("usage: render-scene.mjs scene.json (needs a \"type\") [--svg out.svg] [--png out.png]"); process.exit(2); }
const loaded = JSON.parse(readFileSync(specPath, "utf8"));
if (loaded.sections) {
  // page spec: render every scene to <png-base>-N.png (each carries the page type)
  const base = opt("--png").replace(/\.png$/, "");
  for (const [i, s] of loaded.sections.entries()) {
    const tmp = `/tmp/exo-scene-${process.pid}-${i}.json`;
    writeFileSync(tmp, JSON.stringify({ ...s.scene, type: loaded.type }));
    const { spawnSync } = await import("node:child_process");
    const r = spawnSync(process.execPath, [process.argv[1], tmp, "--png", `${base}-${i + 1}.png`], { stdio: "inherit" });
    if (r.status) process.exitCode = r.status;
  }
  process.exit(process.exitCode || 0);
}
const spec = loaded;
const te = typeError(spec.type, "scene"); if (te) { console.error(te); process.exit(1); }
let r;
try { r = renderScene(spec); } catch (e) { console.error(e.message); process.exit(1); }
const T = TYPES[spec.type], bw = borderPx(spec.type); // SVG units == CSS px at 1000px wide: 5 for solid types, 3 for company-wide
const borderRect = isGradient(spec.type)
  ? `<defs><linearGradient id="tb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="562">${T.gradient.concat(T.gradient[0]).map((c, i, a) => `<stop offset="${i / (a.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect x="${bw / 2}" y="${bw / 2}" width="${1000 - bw}" height="${562 - bw}" rx="14" fill="none" stroke="url(#tb)" stroke-width="${bw}" data-type-border="${spec.type}"/>`
  : `<rect x="${bw / 2}" y="${bw / 2}" width="${1000 - bw}" height="${562 - bw}" rx="14" fill="none" stroke="${T.color}" stroke-width="${bw}" data-type-border="${spec.type}"/>`;
r.svg = r.svg.replace(/<\/svg>\s*$/, borderRect + "</svg>");
r.warns.forEach((w) => console.warn("warn:", w));
const sprite = readFileSync(join(root, "characters/exo-orbs-symbols.svg"), "utf8");
const css = `${fontFaceCss()} body{margin:0;background:#fff} .scene{display:block;width:1000px;height:562px} .scene text{font-family:${HAND_STACK}}`;
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>${sprite}${defsSvg()}${r.svg}`;
const svgOut = opt("--svg"), pngOut = opt("--png");
if (svgOut) {
  // standalone SVG: fold sprite + markers + fonts in so it opens anywhere
  const inner = r.svg.replace(/^<svg /, `<svg xmlns="http://www.w3.org/2000/svg" `).replace("</svg>", `${sprite.replace(/<svg[^>]*>/, "<g>").replace("</svg>", "</g>")}${defsSvg().replace(/<svg[^>]*>/, "<g>").replace("</svg>", "</g>")}<style>${fontFaceCss()}.hand{font-family:${HAND_STACK}}</style></svg>`);
  writeFileSync(svgOut, inner.replace('<title', '<rect width="1000" height="562" fill="#fff"/><title'));
  console.log("wrote", svgOut);
}
if (pngOut) {
  const { browser, page } = await launch({ width: 1000, height: 562 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.locator("svg.scene").screenshot({ path: pngOut });
  await browser.close();
  console.log("wrote", pngOut);
}
