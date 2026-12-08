---
name: exo-orbs
description: Draw explainers, SOPs, system walkthroughs and "what was built" pages in Exo's hand-drawn sketch style, with the Exo orb characters as the actors - Exo AI (black) plus one color-coded orb per department (Flow OS, Deal OS, Exo Academy/EXA, AURA AI, Exo Launch, Exo Concierge). Works with any agent or image tool. Use when something needs to be explained visually, when a feature/SOP/decision needs a sketch, or when asked for an orb character, a department sketch, or an Exa Gallery entry.
---

# Exo orbs: sketch explainers with the Exo characters

Agent-agnostic. This skill is plain markdown + SVG + JSON. Any agent (Grok Bot, Claude, Cursor, Codex, a human) can follow it. It never requires a specific image tool: use whatever the host provides (see "Drawing" below).

Style adapted from **Ian Xiaohei Illustrations** by Ian (MIT). Attribution lives in `NOTICE.md`; keep it in any published page footer.

## The cast

`characters/roster.json` is the source of truth. `characters/svg/<id>.svg` are standalone drawings. `characters/exo-orbs-symbols.svg` is a sprite for inline use.

| id | Character | Color | Department it speaks for |
|---|---|---|---|
| `exo-ai` | **Exo AI** (the original blob, renamed) | obsidian black | The orchestrator; the default actor in every sketch |
| `flow-os` | Flow OS | deep navy `#1A2F6E` | Operations |
| `deal-os` | Deal OS | emerald `#10B981` | Revenue / sales |
| `exa` | Exo Academy (EXA) | sky blue `#60A5FA` | Knowledge, training, living SOPs |
| `aura` | AURA AI | electric violet `#7C3AED` | Hiring / talent |
| `launch` | Exo Launch | coral orange `#F97316` | Marketing / content |
| `concierge` | Exo Concierge | silver pearl `#CBD5E1` (open ring) | Always-on monitoring, client care |

Shared traits (never drop these): small, deadpan, white dot eyes, thin legs, slightly irregular hand-drawn outline, and the curved window-pane reflection on the upper body. Color is the differentiator. Details: `references/characters.md`.

## Pick the actor

1. About one department's work: that department's orb is the star. Exo AI may appear as a supporting actor.
2. About the whole system or a handoff between departments: Exo AI plus the 1-2 departments involved.
3. Unsure: Exo AI alone.
4. Concierge is the exception: it watches from the edge of the frame or encircles the action; it never carries the action alone.

Use at most 3 characters per sketch. Whoever you pick must perform the core action; if removing the character leaves the sketch intact, redraw.

## Sketch rules (summary; full text in `references/style.md`)

- 16:9, pure white, thin black hand-drawn linework, at least 35% empty space.
- One idea per sketch, 3-6 handwritten notes of 2-6 words. Red = problem/key reminder, orange = path/flow, blue = system or assistant note. Characters keep their own brand colors.
- Never: PPT/infographic look, formal flowchart, UI screenshots, cute-mascot look, gradients/shadows, type title in a corner.
- Invent a fresh slightly absurd metaphor each time. Do not copy earlier compositions (`references/ian-calibration/` is for line density only).

## Drawing (tool-agnostic)

Pick the first that applies:

1. **Inline SVG (preferred, works anywhere, no key needed).** Paste `characters/exo-orbs-symbols.svg` once per page, then `<svg viewBox="0 0 600 340"><use href="#exo-orb-flow-os" x="120" y="150" width="50" height="70"/></svg>`. Add scene objects as hand-wobbled paths. Page kit: the `ink` filter is already in the sprite.
2. **Any image-generation tool.** Fill `references/prompt-template.md` (one sketch per call) and pass the character's `color.base` and description from `roster.json`. Attach `characters/svg/<id>.png` as a reference image if the tool accepts references.
3. **No tool at all.** Return the shot list from `references/prompt-template.md` and the SVG snippet; do not claim a finished image.

Rebuild or recolor characters: edit `characters/roster.json`, run `node scripts/build-orbs.mjs`.

## Workflow

1. Read the thing being explained. Find the one idea per sketch.
2. Choose actor(s), mode (feature / SOP / system / decision / gallery entry) and 1-6 shots.
3. Draw (above). Check against `references/qa-checklist.md`.
4. Save as the host project dictates. If it is going into **Exa Gallery**, also write the entry metadata in `references/exa-gallery-entry.md` format (so it is queryable later).

## Output voice

Short and concrete: how many sketches, what each one explains, where saved, which are solid vs optional. English by default; if the audience needs another language, translate notes only, keep the rules.
