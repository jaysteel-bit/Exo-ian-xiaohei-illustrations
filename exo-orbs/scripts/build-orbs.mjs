#!/usr/bin/env node
// Builds SVG characters from characters/roster.json. No dependencies.
//   node scripts/build-orbs.mjs            -> characters/svg/*.svg, characters/exo-orbs-symbols.svg, characters/character-sheet.html
// PNG: any headless browser, e.g.
//   google-chrome --headless --screenshot=character-sheet.png --window-size=1600,900 file://$PWD/characters/character-sheet.html
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fontFaceCss, HAND_STACK } from "./lib/fonts.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roster = JSON.parse(readFileSync(join(root, "characters/roster.json"), "utf8"));

// Geometry is the original Xiaohei bean (viewBox 60x84) so existing explainer pages can swap `#xh` for `#exo-orb-exo-ai` 1:1.
const BEAN = "M30 4 C46 4 54 18 53 36 C52 52 46 62 30 62 C14 62 7 52 7 36 C6 18 14 4 30 4 Z";

function darken(hex, f = 0.55) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}

// Curved window-pane reflection: brand rule "keep the reflection in every sphere's upper hemisphere".
const pane = (tint) => `
  <g clip-path="url(#clip-BODY)">
    <path d="M20 17 C22 10 38 9 41 17 C41 21 36 23 30 23 C24 23 20 21 20 17 Z" fill="#fff" fill-opacity="${tint}"/>
    <path d="M30 10 L30 23 M21 15 C27 18 33 18 40 15 M22 20 C27 17 33 17 39 20" stroke="BODYCOLOR" stroke-width="1.1" fill="none" stroke-opacity=".75"/>
  </g>`;

// Per-department "inner substance" marks, drawn low on the body so they never touch the eyes.
const substance = {
  "exo-ai": ``,
  "flow-os": `<path d="M13 42 q4 -4 8 0 t8 0 t8 0 t8 0 M14 49 q4 -4 8 0 t8 0 t8 0 t7 0" stroke="#9DB7FF" stroke-opacity=".7" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
  "deal-os": `<path d="M14 44 L30 52 L46 44 M30 52 L30 60 M22 40 L30 52 L38 40" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" fill="none" stroke-linejoin="round"/>`,
  "finance": `<g fill="#E6C873" stroke="#0b2d18" stroke-width=".7"><ellipse cx="22" cy="55" rx="7" ry="2.4"/><ellipse cx="22" cy="52" rx="7" ry="2.4"/><ellipse cx="22" cy="49" rx="7" ry="2.4"/><ellipse cx="38" cy="55" rx="7" ry="2.4"/><ellipse cx="38" cy="52" rx="7" ry="2.4"/></g><path d="M27 41 L30 44 L36 38" stroke="#E6C873" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  "exa": `<g fill="#fff" fill-opacity=".7"><circle cx="21" cy="48" r="4"/><circle cx="28" cy="45" r="5.2"/><circle cx="36" cy="48" r="4"/><rect x="19" y="48" width="20" height="4" rx="2"/></g>`,
  "aura": `<g fill="#fff" fill-opacity=".8"><circle cx="18" cy="44" r=".9"/><circle cx="26" cy="50" r="1.2"/><circle cx="34" cy="43" r=".8"/><circle cx="40" cy="51" r="1"/><circle cx="30" cy="57" r=".8"/></g><path d="M15 52 C22 42 36 58 45 46" stroke="#C4B5FD" stroke-opacity=".8" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  "launch": `<path d="M30 60 C20 54 25 47 30 40 C35 47 40 54 30 60 Z" fill="#FBBF24" fill-opacity=".95"/><path d="M30 60 C26 56 28 52 30 48 C32 52 34 56 30 60 Z" fill="#DC2626" fill-opacity=".9"/>`,
};

function bean(c) {
  const body = c.color.base;
  const leg = darken(body, c.id === "exo-ai" ? 1 : 0.7);
  const tint = c.id === "exo-ai" ? 0.28 : 0.38;
  const eye = "#fff";
  return `
  <path d="${BEAN}" fill="${body}"/>
  ${pane(tint).replace("BODYCOLOR", darken(body, 0.45)).replace("clip-BODY", `clip-${c.id}`)}
  <clipPath id="clip-${c.id}"><path d="${BEAN}"/></clipPath>
  <g clip-path="url(#clip-${c.id})">${substance[c.id]}</g>
  <circle cx="22" cy="28" r="3.6" fill="${eye}"/><circle cx="37" cy="28" r="3.6" fill="${eye}"/>
  <path d="M22 61 L19 82 M38 61 L41 82" stroke="${leg}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
}

function ring(c) {
  const edge = "#94A3B8";
  return `
  <ellipse cx="30" cy="32" rx="20.5" ry="26" fill="none" stroke="${edge}" stroke-width="9.4"/>
  <ellipse cx="30" cy="32" rx="20.5" ry="26" fill="none" stroke="${c.color.base}" stroke-width="6.6"/>
  <path d="M14 44 C15 52 21 56.5 30 57" fill="none" stroke="#E6C873" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".9"/>
  <path d="M13 24 C14 14 21 8.5 28 8" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="23.2" cy="7.9" r="2.3" fill="#1e293b"/><circle cx="36.8" cy="7.9" r="2.3" fill="#1e293b"/>
  <path d="M24 57 L21 82 M36 57 L39 82" stroke="${edge}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
}

const drawn = (c) => (c.form === "ring" ? ring(c) : bean(c));
const inkFilter = `<filter id="ink" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G"/></filter>`;

mkdirSync(join(root, "characters/svg"), { recursive: true });
for (const c of roster.characters) {
  writeFileSync(
    join(root, `characters/svg/${c.id}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 84" width="240" height="336" role="img" aria-label="${c.name}">
  <title>${c.name}: ${c.department}</title>
  <defs>${inkFilter}</defs>
  <g filter="url(#ink)">${drawn(c)}</g>
</svg>
`,
  );
}

// Sprite sheet: <svg><use href="exo-orbs-symbols.svg#exo-orb-flow-os"/></svg>  (or inline the file once per page)
writeFileSync(
  join(root, "characters/exo-orbs-symbols.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>${inkFilter}</defs>
${roster.characters.map((c) => `  <symbol id="exo-orb-${c.id}" viewBox="0 0 60 84"><g filter="url(#ink)">${drawn(c)}</g></symbol>`).join("\n")}
</svg>
`,
);

// Character sheet (white page, sketch style, handwritten notes)
const card = (c) => `
  <figure>
    <svg viewBox="0 0 60 84" width="150" height="210"><use href="#exo-orb-${c.id}"/></svg>
    <h2>${c.name}</h2>${c.fullName && c.fullName !== c.name ? `<p class="full">${c.fullName}</p>` : ""}
    <p class="dept" style="color:${c.id === "concierge" ? "#64748B" : c.color.base === "#0A0A0A" ? "#111" : c.color.base}">${c.department}</p>
    <p class="one">${c.oneWord}</p>
    <p class="meta">${c.color.name} <code>${c.color.base}</code>${c.namespace ? ` &middot; ns <code>${c.namespace}</code>` : ""}</p>
  </figure>`;
writeFileSync(
  join(root, "characters/character-sheet.html"),
  `<!doctype html><html><head><meta charset="utf-8"><title>Exo orbs: character sheet</title>
<style>${fontFaceCss()}
  html,body{margin:0;background:#fff;color:#1b1b1b;font-family:${HAND_STACK}}
  .sheet{width:1600px;height:900px;box-sizing:border-box;padding:48px 72px;position:relative}
  h1{font-size:48px;margin:0 0 4px;font-weight:400}
  .sub{font-size:24px;color:#2563eb;margin:0 0 18px}
  .grid{display:grid;grid-template-columns:repeat(8,1fr);gap:14px;margin-top:60px;align-items:start}
  figure{margin:0;text-align:center}
  figure h2{font-size:32px;margin:6px 0 0;line-height:1;font-weight:400}
  .dept{font-size:21px;margin:4px 0 0;line-height:1.05;min-height:46px}
  .full{font-size:17px;margin:0;color:#777}
  .one{font-size:26px;margin:2px 0;color:#ea580c}
  .meta{min-height:30px;font-family:ui-monospace,Menlo,monospace;font-size:11px;color:#555;margin:2px 0}
  code{font-family:inherit}
  .note{position:absolute;font-size:26px}
  .foot{position:absolute;left:72px;right:72px;bottom:34px;font-family:ui-sans-serif,system-ui,sans-serif;font-size:12px;color:#777}
</style></head><body>
${readFileSync(join(root, "characters/exo-orbs-symbols.svg"), "utf8")}
<div class="sheet">
  <h1>The Exo orbs</h1>
  <p class="sub">one intelligence, seven departments. same hand, different color.</p>
  <div class="grid">${roster.characters.map(card).join("")}</div>
  <div class="note" style="left:96px;top:640px;color:#dc2626">&uarr; the one who draws everything</div>
  <div class="note" style="left:560px;top:700px;color:#ea580c">&rarr; colors from the brand spec; Finance is new &rarr;</div>
  <div class="note" style="left:1280px;top:640px;color:#2563eb">an open ring, not a sphere</div>
  <div class="foot">Prototype v${roster.version}. Style adapted from Ian Xiaohei Illustrations by Ian (MIT), see NOTICE.md. Department colors: Exo Enterprise/assets/brand/Department-Orb-Specs.md. Namespaces are draft; Flow OS diff-vocabulary.md wins.</div>
</div></body></html>
`,
);
console.log(`built ${roster.characters.length} characters`);
