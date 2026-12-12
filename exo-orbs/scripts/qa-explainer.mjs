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
import { validateArtifact } from "./lib/artifact.mjs";
import { TYPES, typeError, hexToRgb, hexToArr, isGradient, contrastOnWhite, BORDER_PX, SPECTRUM_BORDER_PX, borderPx } from "./lib/types.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const THRESH = {
  maxWordsPerParagraph: 40, maxWordsPerPanel: 80, minSceneToTextAreaDesktop: 1.2, minSceneHeightMobile: 170,
  minLabelPxMobile: 12, minSlotPxMobile: 10, minBodyPx: 13, minEmptyCells: 0.4, inkPct: [1.2, 10],
  allowedFonts: ["ExoHand", "ExoBody"],
  stripMaxHeight: { mobile: 36, desktop: 30 }, stripFontPx: [11, 12], minBorderContrast: 2.0, borderWidthTolerance: 0.6, // solid types must be 5px, company-wide 3px (+-0.6px)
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
  if (s.emptyCells < THRESH.minEmptyCells) add("fail", "whitespace", `only ${(s.emptyCells * 100).toFixed(0)}% of the frame is empty; reference sketches keep ~50-65%`);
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

const TYPES_FOR_PAGE = Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, { ...t, rgb: t.gradient ? null : hexToRgb(t.color), gradientRgb: t.gradient ? t.gradient.map(hexToRgb) : null }]));

async function inPage(page, vw, canon) {
  return page.evaluate(({ vw, canon, T, types, solidPx, spectrumPx }) => {
    let frameInfo = null;
    const typeErr = (type, where) => (type ? (types[type] ? null : `${where} type "${type}" is unknown`) : `${where} is missing (required)`);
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
      if (!el.closest("svg") && !el.closest("[data-exo-strip]") && px < T.minBodyPx) f("fail", "font-size", `body text ${px}px < ${T.minBodyPx}px: "${el.textContent.trim().slice(0, 30)}"`);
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
    // 7. explainer type + border
    {
      const mt = document.querySelector('meta[name="exo:type"]')?.content, bt = document.body.dataset.type, fr = document.querySelector("[data-exo-frame]");
      const te = typeErr(mt, "meta exo:type"); if (te) f("fail", mt ? "type-unknown" : "type-missing", te);
      else {
        if (bt !== mt) f("fail", "type-mismatch", `body data-type "${bt}" != meta exo:type "${mt}"`);
        if (!fr) f("fail", "border-missing", "no [data-exo-frame] element: every explainer needs the type border frame");
        else {
          const cs = getComputedStyle(fr), T2 = types[mt];
          if (fr.dataset.type !== mt) f("fail", "type-mismatch", `frame data-type "${fr.dataset.type}" != "${mt}"`);
          for (const side of ["Top", "Right", "Bottom", "Left"]) {
            const w = parseFloat(cs[`border${side}Width`]), st = cs[`border${side}Style`];
            const want = T2.gradient ? spectrumPx : solidPx;
            if (st !== "solid" || !(Math.abs(w - want) <= T.borderWidthTolerance)) f("fail", "border-missing", `frame ${side.toLowerCase()} border is ${st} ${w}px; type "${mt}" needs a solid ${want}px border`);
          }
          if (!T2.gradient) {
            for (const side of ["Top", "Right", "Bottom", "Left"]) if (cs[`border${side}Color`] !== T2.rgb) f("fail", "border-color", `type "${mt}" needs border ${T2.color} (${T2.rgb}) but ${side.toLowerCase()} border is ${cs[`border${side}Color`]}`);
          } else {
            const bi = cs.backgroundImage;
            if (!/conic-gradient|linear-gradient/.test(bi) || !T2.gradientRgb.every((c) => bi.includes(c))) f("fail", "border-color", `type "${mt}" needs a gradient border with ${T2.gradient.join(", ")}; got background-image: ${bi.slice(0, 120)}`);
            if (cs.backgroundClip && !/border-box/.test(cs.backgroundClip)) f("fail", "border-color", "gradient must paint the border box");
          }
          if (!document.querySelector("[data-type-chip]")) f("fail", "type-chip", "missing the type chip: color must never be the only signal");
          else if (document.querySelector("[data-type-chip]").textContent.trim() !== T2.label) f("fail", "type-chip", `type chip says "${document.querySelector("[data-type-chip]").textContent.trim()}" but type "${mt}" is labelled "${T2.label}"`);
          const r = fr.getBoundingClientRect(), mr = document.querySelector("main")?.getBoundingClientRect();
          if (!mr || mr.left < r.left || mr.right > r.right + 1) f("fail", "border-missing", "frame does not enclose the page content");
          frameInfo = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
        }
      }
    }
    // 8. artifact strip + machine-readable block + banned text
    let artifactRaw = null, stripInfo = null;
    {
      artifactRaw = document.querySelector('script#exo-artifact[type="application/json"]')?.textContent ?? null;
      const strip = document.querySelector("[data-exo-strip]");
      if (strip) {
        const r = strip.getBoundingClientRect(), cs = getComputedStyle(strip), fr = strip.closest("[data-exo-frame]");
        stripInfo = { h: r.height, fs: parseFloat(cs.fontSize), ff: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(), text: strip.textContent.replace(/\s+/g, " ").trim(),
          inFrame: !!fr, last: !!fr && fr.lastElementChild === strip, overflow: strip.scrollWidth > strip.clientWidth + 1 };
      }
      const clone = document.documentElement.cloneNode(true);
      clone.querySelectorAll("style").forEach((x) => x.remove());
      const html = clone.outerHTML;
      const hits = new Set([...(html.match(/\b(?:ian|xiaohei|credits?|credited|inspired|codex|chatgpt)\b|小黑/gi) || []), ...(html.match(/\bMIT\b/g) || [])].map((x) => x.toLowerCase()));
      if (hits.size) f("fail", "banned-text", `rendered page contains forbidden attribution text: ${[...hits].join(", ")}`);
      if (clone.querySelector("footer")) f("fail", "banned-text", "pages must not have a <footer>: use the artifact strip");
    }
    // 6. meta
    if (!document.querySelector('meta[name="viewport"]')) f("fail", "viewport", "missing <meta name=viewport>");
    if (!document.documentElement.lang) f("warn", "lang", "missing <html lang>");
    const st = document.querySelector('meta[name="exo:status"]')?.content;
    if (!["draft", "promoted"].includes(st)) f("fail", "status", `meta exo:status must be draft|promoted (got ${st})`);
    return { out, totalWords, panels: panels.length, frameInfo, artifactRaw, stripInfo };
  }, { vw, canon, T: THRESH, types: TYPES_FOR_PAGE, solidPx: BORDER_PX, spectrumPx: SPECTRUM_BORDER_PX });
}

function checkArtifact(vw, raw, strip, type) {
  const at = `${vw}px`, seen = (code, msg) => { if (!results.some((x) => x.code === code && x.msg === msg)) add("fail", code, msg, at); };
  let art = null;
  if (raw === null) seen("artifact-json-missing", 'missing <script type="application/json" id="exo-artifact"> block');
  else { try { art = JSON.parse(raw); } catch (e) { seen("artifact-json-invalid", `exo-artifact JSON does not parse: ${e.message}`); } }
  if (!strip) seen("strip-missing", "missing the artifact strip ([data-exo-strip])");
  else {
    if (!strip.inFrame || !strip.last) seen("strip-missing", "the artifact strip must be the last element inside the type border frame");
    if (strip.h > (vw < 600 ? THRESH.stripMaxHeight.mobile : THRESH.stripMaxHeight.desktop)) seen("strip-too-tall", `artifact strip is ${strip.h.toFixed(0)}px tall at ${vw}px (max ${vw < 600 ? THRESH.stripMaxHeight.mobile : THRESH.stripMaxHeight.desktop})`);
    if (strip.fs < THRESH.stripFontPx[0] || strip.fs > THRESH.stripFontPx[1]) seen("strip-font", `artifact strip font is ${strip.fs}px; must be ${THRESH.stripFontPx.join("-")}px`);
    if (strip.ff !== "ExoBody") seen("strip-font", `artifact strip font is "${strip.ff}"; must be the embedded body font (ExoBody)`);
    if (strip.overflow) seen("strip-overflow", "artifact strip text overflows its box");
  }
  if (art && type) {
    if (art.type !== type) seen("artifact-json-invalid", `exo-artifact type "${art.type}" != meta exo:type "${type}"`);
    const { pageId, type: _t, title, status, ...fields } = art;
    for (const m of validateArtifact(fields, type)) seen(/nextStep has/.test(m) ? "next-step-long" : /^urgent/.test(m) ? "urgent-detail" : "artifact-invalid", m);
    if (strip && fields.artifactId && !(strip.text.includes(fields.artifactId) && strip.text.includes(String(fields.nextStep)))) seen("strip-mismatch", "the strip text does not show the artifactId and nextStep from the JSON block");
    if (!pageId || !title || !["draft", "promoted"].includes(status)) seen("artifact-json-invalid", "exo-artifact needs pageId, title and status draft|promoted");
  }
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
    const { out, totalWords, panels, frameInfo, artifactRaw, stripInfo } = await inPage(page, vw, canon);
    checkArtifact(vw, artifactRaw, stripInfo, await page.locator('meta[name="exo:type"]').getAttribute("content").catch(() => null));
    out.forEach((r) => { if (!results.some((x) => x.code === r.code && x.msg === r.msg)) add(r.level, r.code, r.msg, `${vw}px ${r.where}`.trim()); });
    await page.screenshot({ path: join(outDir, `${name}-${vw}.png`), fullPage: true });
    summary[vw] = { totalWords, panels };
    if (frameInfo) {
      // what the reader actually sees: sample border pixels from the screenshot
      const shot = decode(await page.screenshot({ fullPage: true }));
      const dsf = shot.width / vw, mt = await page.locator('meta[name="exo:type"]').getAttribute("content");
      const T2 = TYPES[mt];
      const px = (x, y) => { const i = (Math.round(y * dsf) * shot.width + Math.round(x * dsf)) * 4; return [shot.data[i], shot.data[i + 1], shot.data[i + 2]]; };
      const m = borderPx(mt) / 2, fx = frameInfo.x, fy = frameInfo.y, fw = frameInfo.w, fh = frameInfo.h;
      const pts = [[fx + fw * 0.5, fy + m], [fx + fw * 0.5, fy + fh - m], [fx + m, fy + Math.min(fh * 0.5, 4000)], [fx + fw - m, fy + Math.min(fh * 0.5, 4000)], [fx + fw * 0.25, fy + m], [fx + fw * 0.75, fy + fh - m]];
      const samples = pts.map(([x, y]) => px(x, y));
      const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (samples.every((c) => dist(c, [255, 255, 255]) < 12)) add("fail", "border-invisible", "border pixels are white in the screenshot: the border is not visible", `${vw}px`);
      else if (!T2.gradient) { const want = hexToArr(T2.color); const off = samples.filter((c) => dist(c, want) > 40); if (off.length > 1) add("fail", "border-color", `rendered border pixels do not match ${T2.color} (e.g. rgb(${off[0]}))`, `${vw}px`); }
      else {
        const hit = T2.gradient.filter((g) => pts.concat([[fx + fw * 0.5, fy + m], [fx + m, fy + fh * 0.5]]).some(([x, y]) => dist(px(x, y), hexToArr(g)) < 90));
        const hues = new Set(samples.map((c) => (c[0] > c[2] + 60 && c[1] > 150 ? "y" : c[0] > 180 && c[1] < 120 ? "r" : c[2] > 180 && c[0] < 140 ? "b" : c[1] > 130 && c[0] < 120 && c[2] < 120 ? "g" : "?")));
        if (hues.size < 3 && hit.length < 3) add("fail", "border-color", `company-wide border should show the blue/red/yellow/green spectrum; sampled hues: ${[...hues].join(",")}`, `${vw}px`);
      }
    }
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
