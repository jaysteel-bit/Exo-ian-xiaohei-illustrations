# What makes Ian's examples good (measured, then encoded)

Studied: the 8 README images (`examples/ian-originals/images/`), the 14 calibration images, and his Chinese skill/prompt files (`references/ian-original-zh/`). Numbers are from the 8 README panels (1672x941).

## Composition
1. **One physical metaphor per panel, drawn big.** A filing cabinet, a brick well, a fish on a cutting board, a conveyor with a gap. The idea is carried by one object you can name in one breath, never by a diagram.
2. **The props carry the detail, the character carries the action.** Drawers with handles, bricks in a well, scales on a fish. The character is 25-40% of the frame height and is always doing the verb (holding the box, slicing, cranking, sorting).
3. **One character per panel.** Never a cast. (We allow up to 3 only when two departments genuinely share a story.)
4. **Left to right reading order**, with orange arrows making the path obvious: input props on the left, the actor in the middle, outputs on the right.
5. **Heavy white space.** Ink covers only **2.7-6.2%** of pixels (median ~5%). On a 16x12 grid, **52-64% of cells are completely empty**. The drawing still spans **73-94% of the width** and **56-78% of the height**: the emptiness is around and between the objects, not from drawing tiny.

## Text
6. **Very few labels, very short.** 6-9 text items per panel, almost all 1-4 characters (about 2-8 Latin letters). Most live ON objects (drawer plates, box labels), only 2-3 are free annotations.
7. **Hand-lettered, print-like** (not cursive), the same size everywhere except one bigger red callout. No sentences, no titles in the corner.

## Colour and line
8. **Black linework only**, thin and even, slight wobble, no fills except the black character and the hole. No shading, gradients or shadows.
9. **Three accents, each with one job.** Orange = arrows and paths (the most used accent), red = one warning/callout per panel, blue = a quiet side note (often only one). Together they are a tiny fraction of the ink.

## Why real-world outputs fail to match (and how it is now prevented)
| Failure seen | Cause | Structural fix in this repo |
|---|---|---|
| Wall of text, one small drawing | model treats it as an article | per-panel word caps + "every section needs exactly one drawing" in the page builder and the QA gate (`wall-of-text`, `no-visual`, `text-heavy`) |
| Weird cursive fonts on phones | `font-family: Caveat, cursive` + Google Fonts link: if the link fails the phone's *generic cursive* (Apple Chancery/Comic-like) shows | fonts embedded as base64, hand stack ends in `sans-serif`, never `cursive`; QA fails on any `cursive/fantasy`, external font URL, or non-Exo first family |
| Uglier, less detailed characters | the model redraws the character from the description each time | characters only via `<use href="#exo-orb-*">` from the canonical sprite; QA hashes the sprite and fails redraws |
| Layout breaks / sideways scroll | fixed widths, tiny viewBox text | one responsive CSS, 16:9 SVG at width:100%, QA at 390px and 1280px, min label size at 390px |
| Cluttered, not odd-but-clear | no limit on labels/props | scene spec with hard caps (labels, props, characters, words) validated before drawing |
| Characters decorate instead of act | no required verb | spec requires `doing` per character; reviewers reject idle ones |

## Where we are weaker than Ian (be honest about it)
- Ian's props are richer raster art (perspective bricks, a fish with scales). Ours are simple hand-wobbled line icons from a fixed library. For hero art, use the image-model path with the character PNGs as reference images, then gate it with `qa-explainer.mjs --image`.
- Ian's character reshapes itself into the metaphor (becomes the sorting machine, a funnel). Ours is canonical and never reshaped; the machine is a prop and the character operates it.
