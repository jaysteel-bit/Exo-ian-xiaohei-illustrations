// Scene spec -> SVG. Characters are ALWAYS drawn with <use href="#exo-orb-ID"> from the canonical sprite (never redrawn).
import { TYPES } from "./types.mjs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BOX_PROPS, FLUID_PROPS } from "./props.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const ROSTER = JSON.parse(readFileSync(join(root, "characters/roster.json"), "utf8")).characters;
const byId = Object.fromEntries(ROSTER.map((c) => [c.id, c]));

export const CANVAS = { w: 1000, h: 562 };
export const LIMITS = { characters: 3, props: 8, arrows: 6, labels: 4, slotTexts: 6, totalTexts: 9, labelChars: 24, labelWords: 4, slotChars: 14 };
export const MIN_SLOT_FONT = 28;
const FONT = { m: 36, l: 46 };
const COLORS = { black: "#1b1b1b", red: "#dc2626", orange: "#ea580c", blue: "#2563eb" };
const SW = 2.4;
const textW = (s, size) => s.length * size * 0.47;

function darken(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f).toString(16).padStart(2, "0")).join("");
}

export function validateScene(spec) {
  const errors = [], warns = [];
  const E = (m) => errors.push(m);
  if (!spec || typeof spec !== "object") return { errors: ["scene is not an object"], warns };
  for (const k of ["id", "alt", "idea", "metaphor"]) if (!spec[k] || typeof spec[k] !== "string") E(`missing "${k}" (string)`);
  if (spec.type !== undefined && !TYPES[spec.type]) E(`scene type "${spec.type}" is unknown. Allowed: ${Object.keys(TYPES).join(", ")}`);
  if (spec.idea && spec.idea.split(/\s+/).length > 28) E("idea must be one short sentence (<= 28 words)");
  if (spec.metaphor && spec.metaphor.split(/\s+/).length > 28) E("metaphor must be one physical image (<= 28 words)");
  const chars = spec.characters || [], props = spec.props || [], arrows = spec.arrows || [], labels = spec.labels || [];
  if (chars.length < 1) E("at least 1 character is required");
  if (chars.length > LIMITS.characters) E(`max ${LIMITS.characters} characters per scene (got ${chars.length})`);
  if (props.length > LIMITS.props) E(`max ${LIMITS.props} props (got ${props.length})`);
  if (arrows.length > LIMITS.arrows) E(`max ${LIMITS.arrows} arrows`);
  if (labels.length > LIMITS.labels) E(`max ${LIMITS.labels} free labels (got ${labels.length}); put the rest on props as slot text or cut`);
  const seen = new Set();
  chars.forEach((c, i) => {
    if (!byId[c.ref]) E(`character[${i}] unknown ref "${c.ref}" (use roster ids: ${ROSTER.map((r) => r.id).join(", ")})`);
    if (!c.doing) E(`character[${i}] needs "doing": what it physically does (a character that only stands there is decoration)`);
    if (!Array.isArray(c.at) || !c.h) E(`character[${i}] needs at:[x,y] (feet) and h`);
    else if (c.h < 110) E(`character[${i}] h=${c.h} is too small to read on a phone (min 110)`);
    if (seen.has(c.ref)) E(`character ${c.ref} appears twice`);
    seen.add(c.ref);
  });
  if (chars.length > 1 && chars.length <= LIMITS.characters) {
    const hs = chars.map((c) => c.h || 0);
    if (Math.max(...hs) / Math.min(...hs) > 1.5) warns.push("characters differ a lot in size; keep them similar unless one is far away");
  }
  props.forEach((p, i) => {
    if (!BOX_PROPS[p.ref] && !FLUID_PROPS[p.ref]) E(`prop[${i}] unknown ref "${p.ref}"`);
    if (!Array.isArray(p.at) || !p.w) E(`prop[${i}] needs at:[x,y] (bottom-centre) and w`);
    if (FLUID_PROPS[p.ref] && !p.h) E(`prop[${i}] (${p.ref}) is fluid: needs h`);
  });
  return { errors, warns };
}

function propGeom(p) {
  if (FLUID_PROPS[p.ref]) {
    const w = p.w, h = p.h;
    return { x0: p.at[0] - w / 2, y0: p.at[1] - h, w, h, s: 1, build: () => FLUID_PROPS[p.ref](w, h, SW, p.opts || {}) };
  }
  const probe = BOX_PROPS[p.ref](1, p.opts || {});
  const s = p.w / probe.vw;
  const h = probe.vh * s;
  return { x0: p.at[0] - p.w / 2, y0: p.at[1] - h, w: p.w, h, s, build: () => BOX_PROPS[p.ref](SW / s, p.opts || {}), box: true };
}

export function renderScene(spec, { strict = true } = {}) {
  const { errors, warns } = validateScene(spec);
  const rects = []; // text rects for overlap detection
  const art = [], front = [], charsSvg = [], text = [], arrowsSvg = [];
  const texts = [];
  const bounds = [];
  const addBounds = (name, x, y, w, h) => bounds.push({ name, x, y, w, h });

  // props
  for (const p of spec.props || []) {
    if (!BOX_PROPS[p.ref] && !FLUID_PROPS[p.ref]) continue;
    const geom = propGeom(p);
    const built = geom.build();
    let inner = built.svg;
    const tf = `translate(${geom.x0.toFixed(1)} ${geom.y0.toFixed(1)}) ${geom.box ? `scale(${geom.s.toFixed(4)})` : ""}`;
    let wrap = `<g transform="${tf}">${inner}</g>`;
    const cx = geom.x0 + geom.w / 2, cy = geom.y0 + geom.h / 2;
    if (p.flip) wrap = `<g transform="translate(${cx} 0) scale(-1 1) translate(${-cx} 0)">${wrap}</g>`;
    if (p.rot) wrap = `<g transform="rotate(${p.rot} ${cx} ${cy})">${wrap}</g>`;
    (p.front ? front : art).push(`<g data-prop="${p.ref}">${wrap}</g>`);
    addBounds(`prop ${p.ref}`, geom.x0, geom.y0, geom.w, geom.h);
    // slot texts
    for (const [name, str] of Object.entries(p.slots || {})) {
      const slot = built.slots[name];
      if (!slot) { errors.push(`prop ${p.ref} has no slot "${name}" (has: ${Object.keys(built.slots).join(", ") || "none"})`); continue; }
      const sx = geom.x0 + slot.x * geom.s, sy = geom.y0 + slot.y * geom.s, sw_ = slot.w * geom.s;
      texts.push({ text: String(str), x: sx, y: sy, w: sw_, kind: "slot", color: "black", anchor: "middle" });
    }
    if (p.ref === "timeline") {
      (p.opts?.ticks || []).forEach((t, i) => { const slot = built.slots["t" + (i + 1)]; texts.push({ text: String(t), x: geom.x0 + slot.x, y: geom.y0 + slot.y, w: slot.w, kind: "slot", color: "black", anchor: "middle" }); });
    }
  }

  // arrows
  for (const a of spec.arrows || []) {
    const [x1, y1] = a.from, [x2, y2] = a.to;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const bend = a.bend ?? 0.12;
    const cx = mx - (dy / len) * len * bend, cy = my + (dx / len) * len * bend;
    const col = a.color || "orange";
    arrowsSvg.push(`<path d="M${x1} ${y1} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}" fill="none" stroke="${COLORS[col]}" stroke-width="3.4" stroke-linecap="round" ${a.dashed ? 'stroke-dasharray="9 8"' : ""} marker-end="url(#ah-${col})"/>`);
    addBounds("arrow", Math.min(x1, x2), Math.min(y1, y2), Math.abs(dx), Math.abs(dy));
  }

  // characters
  for (const c of spec.characters || []) {
    const meta = byId[c.ref];
    if (!meta || !Array.isArray(c.at)) continue;
    const k = c.h / 84, w = 60 * k, x = c.at[0] - w / 2, y = c.at[1] - 82 * k;
    let g = `<use href="#exo-orb-${c.ref}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${c.h}" data-char="${c.ref}"/>`;
    const armCol = c.ref === "concierge" ? "#94A3B8" : darken(meta.color.base, c.ref === "exo-ai" ? 1 : 0.7);
    let arms = "";
    for (const a of c.arms || []) {
      const left = a.hand === "left" !== !!c.flip; // flip swaps sides
      const sx = c.at[0] + (left ? -1 : 1) * (c.ref === "concierge" ? 19 : 21) * k, sy = y + (c.ref === "concierge" ? 32 : 40) * k;
      const [tx, ty] = a.to, bend = a.bend ?? 0.25;
      const mx = (sx + tx) / 2, my = (sy + ty) / 2 + Math.abs(tx - sx) * bend;
      arms += `<path class="arm" d="M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${tx} ${ty}" fill="none" stroke="${armCol}" stroke-width="${(2.6 * Math.max(1, k * 1.1)).toFixed(1)}" stroke-linecap="round"/>`;
    }
    if (c.flip) g = `<g transform="translate(${c.at[0]} 0) scale(-1 1) translate(${-c.at[0]} 0)">${g}</g>`;
    if (c.rot) g = `<g transform="rotate(${c.rot} ${c.at[0]} ${c.at[1]})">${g}</g>`;
    const gx = c.at[0], gy = c.at[1] + 6, gw = w * 0.42;
    const ground = `<path class="ground" d="M${(gx - gw).toFixed(1)} ${gy} h${(gw * 0.5).toFixed(1)} m${(gw * 0.25).toFixed(1)} 0 h${(gw * 0.35).toFixed(1)} m${(gw * 0.3).toFixed(1)} 0 h${(gw * 0.4).toFixed(1)} m${(gw * 0.3).toFixed(1)} 0 h${(gw * 0.2).toFixed(1)}" fill="none" stroke="#1b1b1b" stroke-width="2" stroke-linecap="round"/>`;
    (c.front ? front : charsSvg).push(`<g data-actor="${c.ref}">${ground}${arms}${g}</g>`);
    addBounds(`character ${c.ref}`, x, y, w, c.h);
  }

  // free labels
  for (const l of spec.labels || []) {
    const size = FONT[l.size || "m"];
    texts.push({ text: l.text, x: l.at[0], y: l.at[1], size, kind: "label", color: l.color || "black", anchor: l.anchor || "middle", underline: l.underline, pointer: l.pointer });
    if (l.text.length > LIMITS.labelChars) errors.push(`label "${l.text}" is ${l.text.length} chars (max ${LIMITS.labelChars})`);
    if (l.text.trim().split(/\s+/).length > LIMITS.labelWords) errors.push(`label "${l.text}" has more than ${LIMITS.labelWords} words`);
  }

  // fit texts, build svg, check overlaps/bounds
  let slotCount = 0;
  // one consistent size for all slot texts in a scene (the smallest that fits)
  const fitSize = (t) => Math.min(34, t.w / (t.text.length * 0.47));
  const slotMin = Math.min(34, ...texts.filter((t) => t.kind === "slot").map(fitSize));
  for (const t of texts) {
    let size = t.size;
    if (t.kind === "slot") {
      slotCount++;
      if (t.text.length > LIMITS.slotChars) errors.push(`slot text "${t.text}" is ${t.text.length} chars (max ${LIMITS.slotChars})`);
      size = slotMin;
      if (fitSize(t) < MIN_SLOT_FONT) errors.push(`slot text "${t.text}" does not fit its prop at a legible size (${fitSize(t).toFixed(0)} < ${MIN_SLOT_FONT}); shorten it or make the prop wider`);
    }
    t.size = size;
    const w = textW(t.text, size);
    const x0 = t.anchor === "middle" ? t.x - w / 2 : t.anchor === "end" ? t.x - w : t.x;
    const rect = { x: x0, y: t.y - size * 0.8, w, h: size * 1.05, t: t.text };
    rects.push(rect);
    if (rect.x < 14 || rect.x + rect.w > CANVAS.w - 14 || rect.y < 8 || rect.y + rect.h > CANVAS.h - 8) errors.push(`text "${t.text}" runs outside the canvas safe area`);
    text.push(`<text class="hand" data-kind="${t.kind}" x="${t.x.toFixed(1)}" y="${(t.kind === "slot" ? t.y + size * 0.33 : t.y).toFixed(1)}" font-size="${size.toFixed(1)}" fill="${COLORS[t.color]}" text-anchor="${t.anchor}">${esc(t.text)}</text>`);
    if (t.underline) text.push(`<path d="M${(x0 - 6).toFixed(1)} ${(t.y + 14).toFixed(1)} Q${(x0 + w / 2).toFixed(1)} ${(t.y + 19).toFixed(1)} ${(x0 + w + 6).toFixed(1)} ${(t.y + 13).toFixed(1)}" fill="none" stroke="${COLORS[t.color]}" stroke-width="3" stroke-linecap="round"/>`);
    if (t.pointer) {
      const [px, py] = t.pointer, sx = t.x, sy = t.y + (py > t.y ? 20 : -size);
      text.push(`<path d="M${sx.toFixed(1)} ${(sy).toFixed(1)} Q${((sx + px) / 2 + 8).toFixed(1)} ${((sy + py) / 2).toFixed(1)} ${px} ${py}" fill="none" stroke="${COLORS[t.color]}" stroke-width="3" stroke-linecap="round" marker-end="url(#ah-${t.color})"/>`);
    }
  }
  const slotTexts = texts.filter((t) => t.kind === "slot").length;
  if (slotTexts > LIMITS.slotTexts) errors.push(`max ${LIMITS.slotTexts} slot texts (got ${slotTexts})`);
  if (texts.length > LIMITS.totalTexts) errors.push(`max ${LIMITS.totalTexts} texts in total (got ${texts.length})`);
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) errors.push(`texts "${a.t}" and "${b.t}" overlap`);
  }
  for (const b of bounds) if (b.x < -4 || b.y < -4 || b.x + b.w > CANVAS.w + 4 || b.y + b.h > CANVAS.h + 4) errors.push(`${b.name} sticks out of the canvas`);
  // free labels must not sit on props/characters
  for (const t of texts.filter((t) => t.kind === "label")) {
    const r = rects[texts.indexOf(t)];
    for (const b of bounds) {
      if (b.name === "arrow") continue;
      if (r.x < b.x + b.w - 4 && b.x + 4 < r.x + r.w && r.y < b.y + b.h - 4 && b.y + 4 < r.y + r.h) errors.push(`label "${t.text}" overlaps ${b.name}`);
    }
  }
  // overlapping characters
  const cb = bounds.filter((b) => b.name.startsWith("character"));
  for (let i = 0; i < cb.length; i++) for (let j = i + 1; j < cb.length; j++) { const a = cb[i], b = cb[j]; if (a.x < b.x + b.w - 8 && b.x < a.x + a.w - 8) warns.push(`${a.name} and ${b.name} overlap horizontally`); }


  // zoom-to-fit: scale + centre the whole composition so it fills ~85% of the frame (reference panels fill 75-95% of the width)
  const boxes = [...bounds.map((b) => [b.x, b.y, b.x + b.w, b.y + b.h]), ...rects.map((r) => [r.x, r.y, r.x + r.w, r.y + r.h])];
  let fit = "";
  let zoom = 1;
  if (boxes.length) {
    const x0 = Math.min(...boxes.map((b) => b[0])), y0 = Math.min(...boxes.map((b) => b[1])), x1 = Math.max(...boxes.map((b) => b[2])), y1 = Math.max(...boxes.map((b) => b[3]));
    zoom = Math.min((CANVAS.w - 90) / (x1 - x0), (CANVAS.h - 80) / (y1 - y0), 1.45);
    zoom = Math.max(zoom, 0.1);
    for (const t of texts) {
      const eff = t.size * zoom;
      if (t.kind === "slot" && eff < MIN_SLOT_FONT - 0.3) errors.push(`slot text "${t.text}" ends up ${eff.toFixed(0)} units tall after fitting the scene (min ${MIN_SLOT_FONT}); the scene is too wide, make it narrower or shorten text`);
      if (t.kind === "label" && eff < 33) errors.push(`label "${t.text}" ends up ${eff.toFixed(0)} units tall after fitting the scene (min 33); the scene is too wide`);
    }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    fit = `translate(${CANVAS.w / 2} ${CANVAS.h / 2}) scale(${zoom.toFixed(4)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`;
  }
  if (strict && errors.length) { const e = new Error(`scene "${spec.id}" invalid:\n - ` + errors.join("\n - ")); e.errors = errors; throw e; }
  const svg = `<svg class="scene" viewBox="0 0 ${CANVAS.w} ${CANVAS.h}" role="img" aria-labelledby="t-${spec.id}" data-scene="${spec.id}" data-texts="${texts.length}">
<title id="t-${spec.id}">${esc(spec.alt)}</title>
<g class="fit" data-zoom="${zoom.toFixed(3)}" transform="${fit}"><g filter="url(#ink)" class="art">${art.join("")}${arrowsSvg.join("")}${charsSvg.join("")}${front.join("")}</g>
<g class="labels">${text.join("")}</g></g>
</svg>`;
  return { svg, errors, warns };
}

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Marker defs (arrowheads); the ink filter and the characters live in the canonical sprite.
export function defsSvg() {
  const m = (n, c) => `<marker id="ah-${n}" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M2 2 L10 6 L2 10" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></marker>`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${Object.entries(COLORS).map(([n, c]) => m(n, c)).join("")}</defs></svg>`;
}
