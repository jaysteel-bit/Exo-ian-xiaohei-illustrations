# Quality principles (measured targets, enforced by the QA gate)

A good Exo sketch is odd for one second and clear for the rest. These numbers come from measuring the best sketches we had (1672x941 panels) and are what `scripts/qa-explainer.mjs` checks.

## Composition
1. **One physical metaphor per panel, drawn big.** A filing cabinet, a well, a conveyor with a gap. The idea is carried by one object you can name in one breath, never by a diagram.
2. **Props carry the detail, the character carries the action.** The character is 25-40% of the frame height and always does the verb (holds, slices, cranks, sorts). A character that only stands there is rejected.
3. **One character per panel by default.** Up to 3 only when departments genuinely share the story.
4. **Left to right reading order**, with orange arrows making the path obvious: inputs left, actor middle, outputs right.
5. **Heavy white space.** Ink covers 2.7-6.2% of pixels (gate: 1.2-10%). On a 16x12 grid, 52-64% of cells are empty (gate: at least 40%). The drawing still spans 73-94% of the width: the emptiness is around the objects, not from drawing tiny.

## Text
6. **Few labels, very short.** 6-9 text items per panel, mostly 1-4 words, most printed ON objects. At most 4 free labels, 24 characters each.
7. **Hand-lettered, print-like** (never cursive), one size everywhere except one bigger red callout. No sentences, no corner titles.

## Color and line
8. **Black linework only**, thin and even, slight wobble. No shading, gradients or shadows.
9. **Three accents, each with one job.** Orange = arrows and paths, red = one warning per panel, blue = one quiet side note.

## Why outputs drift, and what stops it
| Failure | Cause | Structural fix |
|---|---|---|
| Wall of text, small drawing | treated as an article | word caps per panel; exactly one drawing per section (`wall-of-text`, `no-visual`, `text-heavy`) |
| Cursive fonts on phones | `cursive` fallback or a failed font link | fonts embedded as base64, stack ends in `sans-serif`; QA fails on `cursive`/`fantasy`, external fonts, non-Exo first family |
| Uglier characters | redrawn from a description each time | characters only via `<use href="#exo-orb-*">`; QA hashes the sprite and fails redraws |
| Broken layout, sideways scroll | fixed widths, tiny text | one responsive CSS, QA at 390px and 1280px |
| Clutter | no limits | scene spec with hard caps, validated before drawing |
| Idle characters | no required verb | `doing` is required per character |

## Known limits
- Props are simple hand-wobbled line icons from a fixed library. For richer hero art use the image-model path with the character PNGs as reference images, then gate it with `qa-explainer.mjs --image`.
- Characters are canonical and never reshaped; machines are props the character operates.
