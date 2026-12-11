#!/usr/bin/env node
// QA gate for Exo orb explainers.
//   node scripts/qa-explainer.mjs page.html [--out dir]        render at 390px and 1280px, screenshot, check
//   node scripts/qa-explainer.mjs --image sketch.png           check a raster sketch from an image model
// Exit code 0 = pass, 1 = at least one FAIL (warnings do not fail). Writes <out>/<name>-390.png, -1280.png, report.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { launch } from "./lib/browser.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const THRESH = {
  maxWordsPerParagraph: 40, maxWordsPerPanel: 80, minSceneToTextAreaDesktop: 1.2, minSceneHeightMobile: 170,
  minLabelPxMobile: 12, minSlotPxMobile: 10, minBodyPx: 13, minEmptyCells: 0.4, inkPct: [1.2, 10],
  allowedFonts: ["ExoHand", "ExoBody"],
};

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--out" && args[i - 1] !== "--image");
const imagePath = opt("--image");

const results = [];
const add = (level, code, msg, where = "") => results.push({ level, code, msg, where });

// ---------- raster helpers ----------
function decode(buf) { return PNG.sync.read(buf); }
export function inkStats(png) {
  const { width: w, height: h, data } = png;
  const nonwhite = new Uint8Array(w * h);
  let n = 0, red = 0, orange = 0, blue = 0, nearWhiteBg = 0, corner = 0;
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    if (r + g + b < 720) { nonwhite[i] = 1; n++; }
    if (r > 170 && g < 80 && b < 80) red++;
    if (r > 200 && g > 80 && g < 170 && b < 90) orange++;
    if (b > 150 && r < 100 && g < 140 && b - r > 70) blue++;
  }
  for (const [x, y] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) { const i = (y * w + x) * 4; if (data[i] > 244 && data[i + 1] > 244 && data[i + 2] > 244) corner++; }
  const cols = 16, rows = 12, cw = Math.floor(w / cols), ch = Math.floor(h / rows);
  let empty = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let any = false;
    for (let y = r * ch; y < (r + 1) * ch && !any; y++) for (let x = c * cw; x < (c + 1) * cw; x++) if (nonwhite[y * w + x]) { any = true; break; }
    if (!any) empty++;
  }
  return { inkPct: (100 * n) / (w * h), emptyCells: empty / (cols * rows), red, orange, blue, whiteCorners: corner };
}

if (imagePath) {
  const png = decode(readFileSync(imagePath));
  const s = inkStats(png);
  const ratio = png.width / png.height;
  if (Math.abs(ratio - 16 / 9) > 0.04) add("fail", "aspect", `image is ${png.width}x${png.height}; need 16:9`);
  if (s.whiteCorners < 4) add("fail", "background", "corners are not clean white (cream, grey, textured or gradient background)");
  if (s.emptyCells < THRESH.minEmptyCells) add("fail", "whitespace", `only ${(s.emptyCells * 100).toFixed(0)}% of the frame is empty; Ian's examples keep ~50-65%`);
  if (s.inkPct < THRESH.inkPct[0] || s.inkPct > THRESH.inkPct[1]) add("fail", "ink", `ink coverage ${s.inkPct.toFixed(1)}% outside ${THRESH.inkPct.join("-")}% (too empty or too busy)`);
  if (s.red + s.orange + s.blue < 300) add("warn", "accents", "almost no red/orange/blue annotations");
  report(imagePath);
}

// ---------- HTML mode ----------
function canonicalSymbols() {
  const sprite = readFileSync(join(root, "characters/exo-orbs-symbols.svg"), "utf8");
  const map = {};
  for (const m of sprite.matchAll(/<symbol id="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/g)) map[m[1]] = m[2].replace(/\s+/g, " ").trim();
  return map;
}

async function inPage(page, vw, canon) {
  return page.evaluate(({ vw, canon, T }) => {
    const out = [];
    const f = (level, code, msg, where = "") => out.push({ level, code, msg, where });
    const doc = document.documentElement;
    // 1. horizontal overflow
    if (doc.scrollWidth > vw + 1) f("fail", "overflow-x", `page scrollWidth ${doc.scrollWidth} > viewport ${vw}`);
    for (const el of document.querySelectorAll("main *")) {
      if (el.closest("svg") && el.tagName !== "svg") continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.right > vw + 1) { f("fail", "overflow-x", `<${el.tagName.toLowerCase()} class="${el.className?.baseVal ?? el.className}"> sticks out to ${Math.round(r.right)}px`); break; }
    }
    // 2. fonts
    const styleText = [...document.querySelectorAll("style")].map((s) => s.textContent).join("\n");
    const ffDecls = [...styleText.matchAll(/font-family\s*:\s*([^;}]+)/g)].map((m) => m[1]);
    for (const d of ffDecls) if (/\b(cursive|fantasy)\b/i.test(d)) f("fail", "font-generic", `font-family uses a generic cursive/fantasy fallback: ${d.trim().slice(0, 80)}`);
    for (const el of document.querySelectorAll("[font-family],[style]")) { const v = el.getAttribute("font-family") || el.style.fontFamily || ""; if (/\b(cursive|fantasy)\b/i.test(v)) f("fail", "font-generic", `inline font-family ${v}`); }
    if (/@import|url\(\s*["']?https?:/i.test(styleText)) f("fail", "font-external", "stylesheet loads something over the network (@import or http url); embed fonts as base64");
    if (document.querySelector('link[rel~="stylesheet"],link[rel~="preload"],script[src]')) f("fail", "font-external", "page links an external stylesheet/script; the page must be self-contained");
    const usedFonts = new Map();
    for (const el of document.querySelectorAll("body *")) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own || ["STYLE", "SCRIPT"].includes(el.tagName)) continue;
      const cs = getComputedStyle(el);
      const first = cs.fontFamily.split(",")[0].trim().replace(/["']/g, "");
      const key = `${first}|${cs.fontWeight}`;
      if (!usedFonts.has(key)) usedFonts.set(key, { el, first, weight: cs.fontWeight, size: cs.fontSize });
      if (!T.allowedFonts.includes(first)) f("fail", "font-fallback", `text rendered with "${first}" (first family), not an embedded Exo font: <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 30)}"`);
      const px = parseFloat(cs.fontSize);
      if (!el.closest("svg") && px < T.minBodyPx) f("fail", "font-size", `body text ${px}px < ${T.minBodyPx}px: "${el.textContent.trim().slice(0, 30)}"`);
    }
    for (const { first, weight, size } of usedFonts.values()) {
      if (T.allowedFonts.includes(first) && !document.fonts.check(`${weight} ${size} "${first}"`)) f("fail", "font-not-loaded", `font face ${first} ${weight} is not loaded`);
    }
    // 3. text vs visual
    const panels = [...document.querySelectorAll("[data-panel]")];
    if (panels.length < 2) f("fail", "panels", `found ${panels.length} [data-panel] sections; need >= 2`);
    let totalWords = 0;
    panels.forEach((p, i) => {
      const scenes = p.querySelectorAll("svg.scene");
      const name = `panel ${i + 1}`;
      if (scenes.length !== 1) f("fail", "no-visual", `${name} has ${scenes.length} scene drawings; exactly 1 required`, name);
      const clone = p.cloneNode(true); clone.querySelectorAll("svg").forEach((s) => s.remove());
      const words = clone.innerText ? clone.innerText.trim().split(/\s+/).filter(Boolean).length : (clone.textContent || "").trim().split(/\s+/).filter(Boolean).length;
      totalWords += words;
      if (words > T.maxWordsPerPanel) f("fail", "wall-of-text", `${name} has ${words} words of text (max ${T.maxWordsPerPanel})`, name);
      for (const para of p.querySelectorAll("p,li")) { const n = para.textContent.trim().split(/\s+/).length; if (n > T.maxWordsPerParagraph) f("fail", "long-paragraph", `${name}: a paragraph has ${n} words (max ${T.maxWordsPerParagraph})`, name); }
      const sc = scenes[0]?.getBoundingClientRect();
      if (sc) {
        let textArea = 0;
        for (const el of p.querySelectorAll("h2,p,ol")) { const r = el.getBoundingClientRect(); textArea += r.width * r.height; }
        if (vw >= 1000 && sc.width * sc.height / Math.max(textArea, 1) < T.minSceneToTextAreaDesktop) f("fail", "text-heavy", `${name}: drawing is only ${(sc.width * sc.height / Math.max(textArea, 1)).toFixed(2)}x the text area (min ${T.minSceneToTextAreaDesktop})`, name);
        if (vw < 600 && sc.height < T.minSceneHeightMobile) f("fail", "scene-too-small", `${name}: drawing is ${Math.round(sc.height)}px tall on mobile (min ${T.minSceneHeightMobile})`, name);
      }
    });
    // 4. canonical characters
    const ser = (nodes) => [...nodes].map((n) => new XMLSerializer().serializeToString(n)).join("").replace(/\s+/g, " ").trim();
    const sprites = {};
    document.querySelectorAll('symbol[id^="exo-orb-"]').forEach((s) => (sprites[s.id] = ser(s.childNodes)));
    for (const [id, markup] of Object.entries(canon)) {
      if (!sprites[id]) { f("fail", "sprite-missing", `canonical symbol ${id} is missing from the page`); continue; }
      const xml = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`, "image/svg+xml");
      if (ser(xml.documentElement.childNodes) !== sprites[id]) f("fail", "sprite-modified", `symbol ${id} differs from characters/exo-orbs-symbols.svg (characters must not be redrawn or edited)`);
    }
    document.querySelectorAll("svg.scene").forEach((svg) => {
      const id = svg.dataset.scene || "scene";
      const uses = [...svg.querySelectorAll('use[href^="#exo-orb-"]')];
      if (!uses.length) f("fail", "no-character", `${id}: no character drawn with <use href="#exo-orb-*">`, id);
      uses.forEach((u) => { if (!document.querySelector(u.getAttribute("href"))) f("fail", "dangling-use", `${id}: ${u.getAttribute("href")} does not exist`, id); });
      if (uses.length > 3) f("fail", "too-many-characters", `${id}: ${uses.length} characters (max 3)`, id);
      if (svg.querySelector("symbol")) f("fail", "redrawn-character", `${id}: scene defines its own <symbol>`, id);
      if (svg.querySelector('circle[r="3.6"], path[d^="M30 4 C46 4"]')) f("fail", "redrawn-character", `${id}: a character body/eye is drawn inline instead of via the canonical symbol`, id);
      if (svg.querySelector("image,foreignObject")) f("warn", "raster-in-scene", `${id}: contains <image>/<foreignObject>; characters inside it cannot be verified`, id);
      // 5. text legibility + overlap
      const vb = svg.viewBox.baseVal, sr = svg.getBoundingClientRect(), k = sr.width / vb.width;
      const texts = [...svg.querySelectorAll("text")];
      const boxes = texts.map((t) => ({ t, r: t.getBoundingClientRect() }));
      boxes.forEach(({ t, r }) => {
        const px = parseFloat(t.getAttribute("font-size")) * t.getScreenCTM().a, label = t.textContent.trim();
        if (vw < 600) {
          const slotLike = t.dataset.kind === "slot";
          const min = slotLike ? T.minSlotPxMobile : T.minLabelPxMobile;
          if (px < min) f("fail", "text-too-small", `${id}: "${label}" renders at ${px.toFixed(1)}px on mobile (min ${min})`, id);
        }
        if (r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) f("fail", "text-clipped", `${id}: "${label}" is outside the drawing`, id);
      });
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r, b = boxes[j].r;
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) f("fail", "text-overlap", `${id}: "${boxes[i].t.textContent}" overlaps "${boxes[j].t.textContent}"`, id);
      }
      if (texts.length > 9) f("fail", "too-many-labels", `${id}: ${texts.length} texts (max 9)`, id);
    });
    // 6. meta
    if (!document.querySelector('meta[name="viewport"]')) f("fail", "viewport", "missing <meta name=viewport>");
    if (!document.documentElement.lang) f("warn", "lang", "missing <html lang>");
    const st = document.querySelector('meta[name="exo:status"]')?.content;
    if (!["draft", "promoted"].includes(st)) f("fail", "status", `meta exo:status must be draft|promoted (got ${st})`);
    return { out, totalWords, panels: panels.length };
  }, { vw, canon, T: THRESH });
}

if (target && !imagePath) {
  const file = resolve(target);
  const outDir = resolve(opt("--out") || join(dirname(file), "qa-out"));
  mkdirSync(outDir, { recursive: true });
  const name = basename(file).replace(/\.html?$/, "");
  const canon = canonicalSymbols();
  const external = [];
  const summary = {};
  for (const vw of [390, 1280]) {
    const { browser, page } = await launch({ width: vw, height: vw === 390 ? 844 : 900 }, vw === 390 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {});
    page.on("request", (rq) => { const u = rq.url(); if (!/^(file|data|blob|about):/.test(u)) external.push(u); });
    await page.goto("file://" + file);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const { out, totalWords, panels } = await inPage(page, vw, canon);
    out.forEach((r) => { if (!results.some((x) => x.code === r.code && x.msg === r.msg)) add(r.level, r.code, r.msg, `${vw}px ${r.where}`.trim()); });
    await page.screenshot({ path: join(outDir, `${name}-${vw}.png`), fullPage: true });
    summary[vw] = { totalWords, panels };
    if (vw === 1280) {
      // whitespace / ink per scene (raster check of what the reader sees)
      const scenes = await page.locator("svg.scene").all();
      for (const [i, sc] of scenes.entries()) {
        const png = decode(await sc.screenshot());
        const s = inkStats(png);
        if (s.emptyCells < THRESH.minEmptyCells) add("fail", "whitespace", `scene ${i + 1}: only ${(s.emptyCells * 100).toFixed(0)}% of the frame is empty (min ${THRESH.minEmptyCells * 100}%)`, "1280px");
        if (s.inkPct < THRESH.inkPct[0] || s.inkPct > THRESH.inkPct[1]) add("fail", "ink", `scene ${i + 1}: ink coverage ${s.inkPct.toFixed(1)}% outside ${THRESH.inkPct.join("-")}%`, "1280px");
        summary[`scene${i + 1}`] = { emptyCells: +s.emptyCells.toFixed(2), inkPct: +s.inkPct.toFixed(1) };
      }
    }
    await browser.close();
  }
  if (external.length) add("fail", "external-resource", `page requested network resources: ${[...new Set(external)].slice(0, 3).join(", ")}`);
  report(file, { outDir, name, summary });
}

function report(file, extra = {}) {
  const fails = results.filter((r) => r.level === "fail"), warns = results.filter((r) => r.level === "warn");
  const rep = { file, pass: fails.length === 0, fails: fails.length, warns: warns.length, results, ...extra };
  if (extra.outDir) writeFileSync(join(extra.outDir, `${extra.name}-qa.json`), JSON.stringify(rep, null, 2));
  console.log(`\nQA ${rep.pass ? "PASS" : "FAIL"}: ${basename(file)}  (${fails.length} fail, ${warns.length} warn)`);
  if (extra.summary) console.log("  " + JSON.stringify(extra.summary));
  for (const r of results) console.log(`  ${r.level === "fail" ? "FAIL" : "warn"} [${r.code}] ${r.msg}${r.where ? "  @" + r.where : ""}`);
  if (extra.outDir) console.log(`  screenshots + report: ${extra.outDir}`);
  process.exit(rep.pass ? 0 : 1);
}
if (!target && !imagePath) { console.error("usage: qa-explainer.mjs page.html [--out dir] | --image sketch.png"); process.exit(2); }
