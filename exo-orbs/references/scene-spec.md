# Scene spec: fill this BEFORE drawing

One JSON object per drawing (`schema/scene.schema.json`, enforced by `scripts/lib/scene.mjs`). Canvas 1000x562. `at` = bottom-centre (feet) of the thing.

```json
{
  "id": "leak",
  "type": "urgent",
  "alt": "Exo AI loads papers onto a conveyor that ends over a hole.",
  "idea": "Finished work leaves no trace anyone can search.",
  "metaphor": "A conveyor belt that ends over a hole in the floor.",
  "characters": [{ "ref": "exo-ai", "at": [120, 470], "h": 230, "doing": "loading finished papers onto the belt", "arms": [{ "hand": "right", "to": [236, 322] }] }],
  "props": [
    { "ref": "conveyor", "at": [480, 380], "w": 560, "h": 56 },
    { "ref": "hole", "at": [850, 490], "w": 240, "h": 56 }
  ],
  "arrows": [{ "from": [770, 340], "to": [850, 455], "bend": -0.3, "color": "orange", "dashed": true }],
  "labels": [{ "text": "never found again", "at": [820, 538], "color": "red" }]
}
```

`type` is required (explainer type, sets the page border; see `references/border-legend.md`). Unsure: `"learning-exa"`. Inside a page spec the scene may omit it, but it must equal the page `type`. `render-scene.mjs` refuses a scene without a type and draws the border around the PNG/SVG.

## Page-level `artifact` (required in a page spec)
A page spec also carries `artifact` (`artifactId`, `date`, `nextStep`, `typeDetail`); the builder draws it as the artifact strip and as the `exo-artifact` JSON block. Rules and per-type requirements (urgent: owner + deadline, learning-flow: sopRef): `SKILL.md` section "Artifact strip" and `schema/scene.schema.json` `$defs.artifact`. There is no `footer` field.

## Hard limits (the renderer refuses anything beyond these)
| Thing | Limit |
|---|---|
| characters | 1-3, each `h` >= 110, each needs `doing` |
| props | <= 8 |
| arrows | <= 6 |
| free labels | <= 4, each <= 24 chars and <= 4 words |
| text printed on props (slots) | <= 6, each <= 14 chars, must fit at >= 28 units |
| all texts together | <= 9 |
| text vs text / label vs prop | must not overlap |
| everything | stays inside the canvas safe area |

## Props (`scripts/lib/props.mjs`)
paper, papers, cabinet (slots d1 d2 d3), box (front), machine (panel), funnel, shelf (r1 r2 r3), envelope, tag (text), coins, ledger (left), stamp, magnifier, screen (caption), folder (text), burst, scale (opts tilt -1..1, pans [coins|tag|paper|box,...]), conveyor*, hole*, card* (text), bubble* (opts dashed), timeline* (opts ticks[]). `*` = fluid: give `w` and `h`.
Need a new object? Add it to `props.mjs` (never inline-draw it in a page), then it is available to everyone.

## Fill-in order
1. `idea` (one sentence), 2. `metaphor` (one physical image), 3. choose actors (see SKILL.md), 4. put props left to right, 5. arrows (orange) along the story, 6. at most one red callout, at most one blue note, 7. run the renderer; fix what it rejects. The renderer auto-fits and centres the composition.

## Render
`node scripts/render-scene.mjs scene.json --png out.png` (or `--svg`) for one drawing; `node scripts/build-explainer.mjs page.json` for a whole page (see `examples/pages/*.json`).
