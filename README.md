# Exo Orbs

Exo's hand-drawn sketch characters and explainer style. **Exo AI** (the original blob, renamed) plus one color-coded orb per department, drawn in the same hand. Works with any agent or image tool; it is plain markdown, SVG and JSON.

![Exo orbs character sheet](exo-orbs/characters/character-sheet.png)

| Character | Color | Department |
|---|---|---|
| Exo AI | obsidian black | orchestrator |
| Flow OS | deep navy | operations |
| Deal OS | emerald | sales |
| Exo Academy (EXA) | sky blue | knowledge, SOPs |
| AURA AI | electric violet | hiring |
| Exo Launch | coral orange | marketing |
| Exo Concierge | silver pearl ring | always-on care |

## Use it

- **Any agent:** point it at `exo-orbs/SKILL.md`. No tool names, no platform paths.
- **Inline in a page:** paste `exo-orbs/characters/exo-orbs-symbols.svg`, then `<use href="#exo-orb-flow-os" .../>`. Example: `examples/exo/handoff-scene.svg`.
- **Image generator:** fill `exo-orbs/references/prompt-template.md` with the character's fields from `characters/roster.json`.
- **Change a color or add a department:** edit `characters/roster.json`, run `node exo-orbs/scripts/build-orbs.mjs`.
- **Flow OS / Exa Gallery:** see `exo-orbs/integrations/flow-os/README.md`.

## Layout

```
exo-orbs/
  SKILL.md                   agent-agnostic instructions
  manifest.json
  characters/                roster.json (source), svg/ (svg + png each), sprite, character sheet
  references/                style, prompt template, QA, character bible, Exa Gallery entry format
    ian-original-zh/         Ian's original Chinese skill, unchanged (attribution)
    ian-calibration/         Ian's example images (line-density calibration only)
  scripts/build-orbs.mjs     rebuilds the SVGs and the sheet, no dependencies
  integrations/flow-os/      draft Exa Gallery integration
examples/
  exo/                       Exo-made examples
  ian-originals/             Ian's original examples and prompts
```

## Credit and license

MIT. Derived from [Ian Xiaohei Illustrations](https://github.com/helloianneo/ian-xiaohei-illustrations) by Ian. See `NOTICE.md`; keep it with any redistribution.

*Prototype status: characters and docs are a first pass for review. Department colors follow Exo's internal brand specs; namespaces are draft.*
