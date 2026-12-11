import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = join(dirname(fileURLToPath(import.meta.url)), "../../fonts");
const b64 = (f) => readFileSync(join(dir, f)).toString("base64");
// Embedded (base64) so a page never depends on the network or on a phone's system fonts.
export const HAND_STACK = `"ExoHand", "Patrick Hand", sans-serif`;   // deliberately NO generic "cursive"/"fantasy"
export const BODY_STACK = `"ExoBody", "Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
export function fontFaceCss() {
  return `@font-face{font-family:"ExoHand";src:url(data:font/woff2;base64,${b64("ExoHand-PatrickHand.woff2")}) format("woff2");font-weight:400;font-style:normal;font-display:block}
@font-face{font-family:"ExoBody";src:url(data:font/woff2;base64,${b64("ExoBody-AtkinsonHyperlegible-Regular.woff2")}) format("woff2");font-weight:400;font-style:normal;font-display:block}
@font-face{font-family:"ExoBody";src:url(data:font/woff2;base64,${b64("ExoBody-AtkinsonHyperlegible-Bold.woff2")}) format("woff2");font-weight:700;font-style:normal;font-display:block}`;
}
