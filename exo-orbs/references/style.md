# Sketch style (English, tool-agnostic)

Adapted from Ian Xiaohei Illustrations by Ian (MIT): <https://github.com/helloianneo/ian-xiaohei-illustrations>. Ian's original is Chinese-first and Codex-specific; this version keeps his visual language and removes both constraints. His originals are archived in `references/ian-original-zh/`.

## In one line
White paper, minimal, hand-drawn, lots of empty space, slightly absurd, like a whiteboard sketch that explains exactly one idea. Clear structure, never a manual.

## Must
- 16:9 landscape (other ratios only on request).
- Pure white background: no cream, paper texture, gradient, shadow or noise.
- Thin black hand-drawn linework with a slight wobble, no heavy outlines.
- Subject fills about 40-60% of the frame, at least 35% empty space, ideally one quiet area.
- 3-6 short handwritten notes (2-6 words each). Show structure; never write its type name on the sketch.

## Color
- Black: linework, frames, main objects, main text.
- Red: problems, warnings, the key reminder, the result.
- Orange: paths, arrows, flow from A to B.
- Blue: secondary notes, system or assistant state.
- Characters are the exception: they carry their department color (`characters/roster.json`).

## Never
Commercial illustration, PPT infographic, formal flowchart, course slide, cute cartoon or poster, children's illustration, complex architecture diagram, polished flat illustration, techy UI style, real app screenshots, busy backgrounds, gradients/shadows/textures, labelling every node, a type title in the top-left ("Workflow", "Architecture", "Common pitfalls").

## Structure types (pick one, don't mix)
Workflow (input, process, output) / system part (3-5 modules, one action) / before-after / character state / concept metaphor (one big strange machine) / method layers (stacked boxes, not a pyramid) / map route / mini comic (2-4 frames).

## Inventing a metaphor
1. Turn the abstract idea into one physical action: stuck, leaking, sorting, settling, fermenting, opening, folding, unpacking, returning.
2. Turn the system into a low-tech object: broken machine, cardboard box, drawer, funnel, scale, mailbox, well, ladder, pipe, gate, turntable, black box, hole punch.
3. Make the character do the work: stuck in the machine, pulling the wrong wire, guarding the gate, carrying, mending, weighing, recording, stuffing something into an odd device.
Use 1-2 objects, not a pile. Never copy a previous composition unless explicitly asked.

## Fonts (HTML/SVG)
- Sketch text: **Patrick Hand** (SIL OFL), body: **Atkinson Hyperlegible** (SIL OFL). Both are embedded as base64 woff2 by `scripts/build-explainer.mjs` (`fonts/`). No Google Fonts link, no CDN: pages work offline and on any phone.
- Stacks: `"ExoHand","Patrick Hand","Comic Neue","Segoe Print",sans-serif` and `"ExoBody","Atkinson Hyperlegible",system-ui,sans-serif`. **Never** `cursive` or `fantasy`: on phones those map to a script face, which is the "weird cursive" failure.
- Mobile layout holds at 390px: one column, 16:9 drawing at width 100%, scene text >= 12px at that width. QA enforces it.
