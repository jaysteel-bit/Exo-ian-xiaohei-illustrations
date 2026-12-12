#!/usr/bin/env node
// node scripts/build-legend.mjs  -> characters/border-legend.png + references/border-legend.md (from characters/explainer-types.json)
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TYPE_CONFIG, TYPES, frameCss, BORDER_PX, SPECTRUM_BORDER_PX as SPECTRUM_PX } from "./lib/types.mjs";
import { fontFaceCss, HAND_STACK, BODY_STACK } from "./lib/fonts.mjs";
import { launch } from "./lib/browser.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const short = { "learning-exa": "gallery / overall learning (DEFAULT)", "learning-flow": "task-learning: actions, doing", urgent: "urgent / important, take caution", marketing: "marketing, content", sales: "sales: pipeline, quotes", "it-code": "IT and code", finance: "pricing math, cash, books", people: "hiring, talent, onboarding", "company-wide": "strategy, spans every department" };
const swatch = (t) => (t.gradient ? "spectrum" : t.color);
const cards = TYPE_CONFIG.types.map((t) => `<div class="card" style="${frameCss(t.id)}"><b>${t.label}</b><span class="hand">${short[t.id]}</span><code>${t.id} · ${swatch(t)}</code>${t.default ? '<em>default</em>' : ""}</div>`).join("");
const html = `<!doctype html><meta charset="utf-8"><style>${fontFaceCss()}
body{margin:0;background:#fff;font:400 17px/1.4 ${BODY_STACK};color:#1b1b1b;padding:28px 34px;width:1100px}
h1{font:700 32px/1.1 ${BODY_STACK};margin:0 0 4px}p{margin:0 0 20px;color:#444}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{border-radius:14px;padding:16px 16px 12px;display:flex;flex-direction:column;gap:4px;position:relative;min-height:92px}
.card b{font-size:21px}.hand{font:400 21px/1.2 ${HAND_STACK};color:#333}code{font:400 13px ui-monospace,Menlo,monospace;color:#666}
em{position:absolute;right:12px;top:12px;font:400 17px ${HAND_STACK};color:#2563eb}
</style><h1>Explainer type borders</h1><p>Every explainer page is framed by a thin ${BORDER_PX}px border (company-wide: ${SPECTRUM_PX}px spectrum). The color tells you what kind of explainer it is. Most are blue.</p><div class="grid">${cards}</div>`;
const { browser, page } = await launch({ width: 1160, height: 700 });
await page.setContent(html); await page.evaluate(() => document.fonts.ready);
await page.locator("body").screenshot({ path: join(root, "characters/border-legend.png") });
await browser.close();
const md = `# Explainer type borders (legend)

![legend](../characters/border-legend.png)

Source of truth: \`characters/explainer-types.json\`. Border = thin solid ${BORDER_PX}px frame around the page (${SPECTRUM_PX}px for the company-wide spectrum). Every page also shows a type chip with the name, so color is never the only signal.

| \`type\` | Border | Use for | Decided by |
|---|---|---|---|
${TYPE_CONFIG.types.map((t) => `| \`${t.id}\`${t.default ? " (default)" : ""} | ${t.gradient ? "Google-style spectrum " + t.gradient.map((g) => "`" + g + "`").join(" ") : "`" + t.color + "` " + t.colorName} | ${t.meaning} | ${t.decidedBy} |`).join("\n")}

Rules
- \`type\` is required on every page spec and every gallery entry. Unsure? Use \`learning-exa\` (most explainers are blue).
- The builder refuses a missing/unknown type; the QA gate fails on a missing/unknown type, a border color that does not match the type, a missing/thick/hidden border, or a missing type chip.
- Urgent red is the same red as the red callout ink in drawings. Border = whole page; callout = one warning word inside a drawing. Do not use a red callout to mean "this page is urgent": set \`type: "urgent"\`.
- \`company-wide\` is a thin repeating diagonal gradient (blue, red, yellow, green) painted in the border box, still ${SPECTRUM_PX}px wide (thinner than the solid borders).
- \`it-code\` beige is \`#C2AB74\`: darker than pale sand so a 5px line is visible on white (contrast about 2.2:1, like the light blue).
`;
writeFileSync(join(root, "references/border-legend.md"), md);
console.log("wrote characters/border-legend.png + references/border-legend.md");
