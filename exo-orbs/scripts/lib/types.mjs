// Explainer types: one JSON (characters/explainer-types.json) drives the builder, the QA gate, the legend and docs.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const file = join(dirname(fileURLToPath(import.meta.url)), "../../characters/explainer-types.json");
export const TYPE_CONFIG = JSON.parse(readFileSync(file, "utf8"));
export const TYPES = Object.fromEntries(TYPE_CONFIG.types.map((t) => [t.id, t]));
export const DEFAULT_TYPE = TYPE_CONFIG.default;
export const BORDER_PX = TYPE_CONFIG.borderWidthPx; // solid types: 5px
export const SPECTRUM_BORDER_PX = TYPE_CONFIG.spectrumBorderWidthPx ?? 3; // company-wide: 3px
/** Border width in CSS px for a type. */
export const borderPx = (type) => (isGradient(type) ? SPECTRUM_BORDER_PX : BORDER_PX);
export const isGradient = (type) => Array.isArray(TYPES[type]?.gradient);

/** Returns an error string or null. `type` is required: an agent that is unsure writes "learning-exa" on purpose. */
export function typeError(type, where = "page") {
  if (type === undefined || type === null || type === "") return `${where} is missing "type" (required). Unsure? use "${DEFAULT_TYPE}". Allowed: ${Object.keys(TYPES).join(", ")}`;
  if (!TYPES[type]) return `${where} type "${type}" is unknown. Allowed: ${Object.keys(TYPES).join(", ")}`;
  return null;
}
/** CSS for the frame. Solid types: plain border. company-wide: transparent border painted by a conic gradient (3px wide, thinner than the 5px solid borders), as repeating diagonal bands. */
export function frameCss(type, bg = "#fff") {
  const t = TYPES[type], w = borderPx(type);
  if (isGradient(type)) {
    // repeating diagonal bands: every edge of a tall or narrow page shows all four colors, however long the page is
    const stops = [...t.gradient, t.gradient[0]].map((c, i) => `${c} ${i * 75}px`).join(",");
    return `border:${w}px solid transparent;background:linear-gradient(${bg},${bg}) padding-box,repeating-linear-gradient(135deg,${stops}) border-box`;
  }
  return `border:${w}px ${TYPE_CONFIG.borderStyle} ${t.color}`;
}
export function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; }
export function hexToArr(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function contrastOnWhite(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
  return 1.05 / (L + 0.05);
}
