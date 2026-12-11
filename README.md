# Exo Orbs

Exo's hand-drawn sketch characters and explainer style. **Exo AI** (the original blob, renamed) plus one color-coded orb per department, drawn in the same hand. Works with any agent or image tool; it is plain markdown, SVG and JSON.

![Exo orbs character sheet](exo-orbs/characters/character-sheet.png)

![Explainer type borders](exo-orbs/characters/border-legend.png)

| Character | Color | Department |
|---|---|---|
| Exo AI | obsidian black | orchestrator |
| Flow OS | deep navy | operations |
| Deal OS | emerald | revenue / sales |
| Finance | deep forest green `#14532D` | pricing, cash, books |
| EXA (Exo Academy) | sky blue | knowledge, SOPs |
| AURA AI | electric violet | people |
| Exo Launch | orange | marketing |
| Exo Concierge | silver pearl ring | always-on care |

Eyes stay on every orb: this internal comic library is exempt from the brand book's "no faces on Orbs".

## Use it (mandatory pipeline)

1. Pick the explainer **`type`** (it sets the page border color; unsure = `learning-exa`; legend `exo-orbs/characters/border-legend.png`) and write a **scene spec** (`exo-orbs/references/scene-spec.md`): one idea, one physical metaphor, characters that act, short labels.
2. Characters only via the canonical sprite `<use href="#exo-orb-flow-os">`; objects only from the prop library. Never redraw.
3. Render: `node exo-orbs/scripts/build-explainer.mjs page.json --out page.html` or `render-scene.mjs scene.json --png out.png`.
4. **QA gate**: `node exo-orbs/scripts/qa-explainer.mjs page.html` (390px + 1280px, must print `QA PASS`). Setup: `cd exo-orbs && npm install`. Self-test: `npm test`.
5. Deliver with the screenshots. Examples: `exo-orbs/examples/pages/`.

Other: **Any agent** reads `exo-orbs/SKILL.md`. **Image generator** path: `scripts/scene-to-prompt.mjs` + character PNGs as references + `qa-explainer.mjs --image`. **Change a color or add a department**: edit `characters/roster.json`, run `node exo-orbs/scripts/build-orbs.mjs`. **Flow OS / Exa Gallery**: `exo-orbs/integrations/flow-os/README.md`.

## Layout

```
exo-orbs/
  SKILL.md                   agent-agnostic instructions
  manifest.json
  characters/                roster.json (source), svg/ (svg + png each), sprite, character sheet
  references/                style, prompt template, QA, character bible, Exa Gallery entry format
    ian-original-zh/         Ian's original Chinese skill, unchanged (attribution)
    ian-calibration/         Ian's example images (line-density calibration only)
  schema/scene.schema.json   scene spec schema (docs; rules enforced in scripts/lib/scene.mjs)
  fonts/                     Patrick Hand + Atkinson Hyperlegible (SIL OFL), embedded into pages
  scripts/build-orbs.mjs     rebuilds the SVGs and the sheet
  scripts/render-scene.mjs, build-explainer.mjs, scene-to-prompt.mjs   spec -> drawing / page / image prompt
  scripts/build-legend.mjs   rebuilds the type-border legend from characters/explainer-types.json
  scripts/qa-explainer.mjs   the QA gate; tests/qa-gate.test.mjs proves it rejects bad output
  integrations/flow-os/      draft Exa Gallery integration
examples/
  exo-orbs/examples/pages/   three gold-standard explainers (json + html)
  exo/                       Exo-made examples
  ian-originals/             Ian's original examples and prompts
```

## Credit and license

MIT. Derived from [Ian Xiaohei Illustrations](https://github.com/helloianneo/ian-xiaohei-illustrations) by Ian. See `NOTICE.md`; keep it with any redistribution.

*Prototype status: characters and docs are a first pass for review. Department colors follow Exo's internal brand specs; namespaces are draft.*
