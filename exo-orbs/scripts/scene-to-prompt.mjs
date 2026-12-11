#!/usr/bin/env node
// node scripts/scene-to-prompt.mjs scene.json  -> strict image-model prompt built from a scene spec (image-model path).
// Attach characters/svg/<id>.png for every character in the scene as reference images (the prompt says so).
import { readFileSync } from "node:fs";
import { ROSTER, validateScene } from "./lib/scene.mjs";
const spec = JSON.parse(readFileSync(process.argv[2], "utf8"));
const { errors } = validateScene(spec);
if (errors.length) { console.error("scene spec invalid:\n - " + errors.join("\n - ")); process.exit(1); }
const byId = Object.fromEntries(ROSTER.map((c) => [c.id, c]));
const where = (x, y) => `${x < 340 ? "left" : x > 660 ? "right" : "centre"}${y < 200 ? " top" : y > 400 ? " bottom" : ""}`;
const chars = spec.characters.map((c) => {
  const m = byId[c.ref];
  const look = m.form === "ring" ? "an open pearl-silver ring (not a sphere) with two small dark dot eyes on the band, thin legs" : `a small solid ${m.color.name.toLowerCase()} (${m.color.base}) bean-shaped creature with two white dot eyes, thin legs and a curved window-pane reflection on its upper body`;
  return `- "${m.name}" (reference image ${m.id}.png, copy it exactly, do not redesign): ${look}. Placed ${where(...c.at)}. Action: ${c.doing}.`;
}).join("\n");
const props = (spec.props || []).map((p) => `- ${p.ref} at ${where(...p.at)}${p.slots ? `, with the exact text ${Object.values(p.slots).map((t) => `"${t}"`).join(", ")}` : ""}`).join("\n");
const arrows = (spec.arrows || []).map((a) => `- ${a.color || "orange"} ${a.dashed ? "dashed " : ""}arrow from the ${where(...a.from)} to the ${where(...a.to)}`).join("\n");
const labels = (spec.labels || []).map((l) => `- ${l.color || "black"}: "${l.text}" near the ${where(...l.at)}`).join("\n");
console.log(`A 16:9 landscape explanatory sketch, ONE image, in English.
Pure white background (no paper texture, no grey, no gradient, no shadow). Thin black hand-drawn ink linework with a slight wobble.
At least 50% of the frame is empty white space. The drawing fills about 75-90% of the width.

Metaphor (draw this one physical image, nothing else): ${spec.metaphor}
Idea it explains: ${spec.idea}

Characters (use the attached reference images; keep their exact shape, color and face; do not add clothes, mouths or extra detail):
${chars}

Objects:
${props || "- none"}

Arrows:
${arrows || "- none"}

Handwritten text (spell EXACTLY these words, nothing else, no title, no corner label):
${labels || "- none"}${(spec.props || []).some((p) => p.slots) ? "\n(plus the object texts listed above)" : ""}
Colour use: orange only for arrows/paths, red only for the warning or result note, blue only for the system note. Everything else black. Characters keep their own colours.

Not allowed: PPT or infographic look, flowchart boxes, UI screenshots, cute mascot style, children's illustration, shading, gradients, more than ${spec.characters.length} character(s), any extra words.`);
