#!/usr/bin/env node
// node scripts/build-explainer.mjs page-spec.json [--out file.html] [--svg-dir dir]
// Validates the page spec + every scene spec, then writes ONE self-contained HTML file (fonts, sprite, CSS embedded).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { renderScene, defsSvg, esc } from "./lib/scene.mjs";
import { fontFaceCss, HAND_STACK, BODY_STACK } from "./lib/fonts.mjs";
import { TYPES, typeError, frameCss } from "./lib/types.mjs";
import { validateArtifact, stripSegments, artifactJson } from "./lib/artifact.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const PAGE_LIMITS = { lede: 40, caption: 25, headingWords: 8, steps: 4, stepWords: 14, sections: [2, 5], titleWords: 12 };
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

export function validatePage(p) {
  const e = [];
  for (const k of ["id", "title", "eyebrow", "lede", "status"]) if (!p[k]) e.push(`page missing "${k}"`);
  const te = typeError(p.type, "page"); if (te) e.push(te);
  if (!te) validateArtifact(p.artifact, p.type).forEach((m) => e.push(`artifact: ${m}`));
  if (p.footer !== undefined) e.push('"footer" is not allowed: pages carry the artifact strip instead');
  (p.sections || []).forEach((s, i) => { if (s.scene?.type !== undefined && s.scene.type !== p.type) e.push(`section ${i + 1} scene type "${s.scene.type}" must equal the page type "${p.type}" (or be omitted)`); });
  if (!["draft", "promoted"].includes(p.status)) e.push(`status must be "draft" or "promoted"`);
  if (words(p.title) > PAGE_LIMITS.titleWords) e.push(`title > ${PAGE_LIMITS.titleWords} words`);
  if (words(p.lede) > PAGE_LIMITS.lede) e.push(`lede > ${PAGE_LIMITS.lede} words`);
  const n = (p.sections || []).length;
  if (n < PAGE_LIMITS.sections[0] || n > PAGE_LIMITS.sections[1]) e.push(`need ${PAGE_LIMITS.sections.join("-")} sections (got ${n})`);
  (p.sections || []).forEach((s, i) => {
    if (!s.scene) e.push(`section ${i + 1} has no scene: every section needs a drawing`);
    if (words(s.heading) > PAGE_LIMITS.headingWords || !s.heading) e.push(`section ${i + 1} heading missing or > ${PAGE_LIMITS.headingWords} words`);
    if (words(s.caption) > PAGE_LIMITS.caption) e.push(`section ${i + 1} caption > ${PAGE_LIMITS.caption} words`);
    if ((s.steps || []).length > PAGE_LIMITS.steps) e.push(`section ${i + 1} has > ${PAGE_LIMITS.steps} steps`);
    (s.steps || []).forEach((t) => words(t) > PAGE_LIMITS.stepWords && e.push(`section ${i + 1} step too long: "${t}"`));
  });
  return e;
}

const CSS = `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:#fff;color:#1b1b1b;font:400 17px/1.55 ${BODY_STACK}}
.frame{max-width:1000px;margin:6px 4px;border-radius:16px;overflow:hidden}
main{max-width:980px;margin:0 auto;padding:16px 7px 18px}
@media (min-width:1020px){.frame{margin:20px auto}.strip{margin:0 30px 6px!important}}
@media (max-width:599px){.strip .date{display:none}}
@media (min-width:600px){main{padding:22px 20px 22px}.strip{margin:0 20px 6px}}
.hand{font-family:${HAND_STACK}}
.eyebrow{font:400 20px/1.2 ${HAND_STACK};color:#2563eb;margin:0 0 6px}
h1{font:700 clamp(28px,6.4vw,46px)/1.08 ${BODY_STACK};margin:0 0 12px;letter-spacing:-.01em}
.lede{font-size:clamp(17px,2.4vw,20px);max-width:46ch;margin:0 0 18px;color:#333}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px;padding:0;list-style:none}
.chip{font:400 18px/1 ${HAND_STACK};padding:6px 10px 5px;border:2px solid #1b1b1b;border-radius:10px;background:#fff}
.chip.type{display:inline-flex;align-items:center;gap:7px}.chip.type i{display:inline-block;width:12px;height:12px;border-radius:50%;flex:none}
.chip.draft{color:#ea580c;border-color:#ea580c}.chip.promoted{color:#2563eb;border-color:#2563eb}
.panel{margin:38px 0 0}
.panel h2{font:700 clamp(21px,4.6vw,28px)/1.2 ${BODY_STACK};margin:0 0 10px}
.scene{display:block;width:100%;height:auto;max-width:100%;overflow:hidden}
.scene text{font-family:${HAND_STACK}}
.caption{margin:8px 0 0;font-size:17px;color:#222;max-width:60ch}
.steps{margin:10px 0 0;padding-left:1.3em;font-size:16px;color:#333;max-width:60ch}.steps li{margin:3px 0}
.strip{margin:0 7px 5px;padding:4px 0 0;border-top:1px solid #e4e4e4;font:400 11.5px/14px ${BODY_STACK};color:#5b5b5b;letter-spacing:.01em}
.strip{display:flex;flex-wrap:wrap;gap:0 12px}
.strip span{white-space:nowrap}.strip .next{white-space:normal}.strip .id{font-variant-numeric:tabular-nums;color:#444}.strip .key{color:#1b1b1b;font-weight:700}.strip .next b{color:#1b1b1b;font-weight:700}
@media (min-width:900px){.panel{margin-top:54px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const stripHtml = (page) => stripSegments(page.artifact, page.type).map(([label, value, cls]) => `<span class="${cls}">${label ? `<b>${esc(label)}</b> ` : ""}${esc(value)}</span>`).join("");
const dot = (t) => (TYPES[t].gradient ? `conic-gradient(${[...TYPES[t].gradient, TYPES[t].gradient[0]].join(",")})` : TYPES[t].color);

export function buildPage(page) {
  const pe = validatePage(page);
  const sceneOut = (page.sections || []).map((s) => (s.scene ? renderScene(s.scene) : null));
  if (pe.length) throw new Error("page invalid:\n - " + pe.join("\n - "));
  const sprite = readFileSync(join(root, "characters/exo-orbs-symbols.svg"), "utf8").trim();
  const sections = page.sections.map((s, i) => `
<section class="panel" data-panel="${i + 1}">
  <h2>${esc(s.heading)}</h2>
  ${sceneOut[i].svg}
  ${s.caption ? `<p class="caption">${esc(s.caption)}</p>` : ""}
  ${s.steps?.length ? `<ol class="steps">${s.steps.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}
</section>`).join("\n");
  const chips = (page.chips || []).map((c) => `<li class="chip">${esc(c)}</li>`).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="exo:id" content="${esc(page.id)}"><meta name="exo:type" content="${page.type}"><meta name="exo:status" content="${page.status}">
<script type="application/json" id="exo-artifact">${JSON.stringify(artifactJson(page)).replaceAll("<", "\\u003c")}</script>
<style>${fontFaceCss()}${CSS}</style></head>
<body data-exo-explainer="${esc(page.id)}" data-status="${page.status}" data-type="${page.type}">
${sprite}
${defsSvg()}
<div class="frame" data-exo-frame data-type="${page.type}" style="${frameCss(page.type)}">
<main>
<header>
  <p class="eyebrow">${esc(page.eyebrow)}</p>
  <h1>${esc(page.title)}</h1>
  <p class="lede">${esc(page.lede)}</p>
  <ul class="chips"><li class="chip type" data-type-chip><i style="background:${dot(page.type)}"></i>${esc(TYPES[page.type].label)}</li><li class="chip ${page.status}">${page.status}</li>${chips}</ul>
</header>
${sections}
</main>
<div class="strip" data-exo-strip>${stripHtml(page)}</div>
</div></body></html>`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const specPath = args.find((a) => !a.startsWith("--"));
  if (!specPath) { console.error("usage: build-explainer.mjs page-spec.json [--out file.html]"); process.exit(2); }
  const oi = args.indexOf("--out");
  const out = oi >= 0 ? args[oi + 1] : specPath.replace(/\.json$/, ".html");
  try {
    const html = buildPage(JSON.parse(readFileSync(specPath, "utf8")));
    writeFileSync(out, html);
    console.log(`wrote ${out} (${(html.length / 1024).toFixed(0)} KB)`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
