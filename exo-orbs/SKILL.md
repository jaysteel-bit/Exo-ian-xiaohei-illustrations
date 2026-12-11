---
name: exo-orbs
description: Make explainers, SOP walkthroughs, system maps and "what was built" pages in Exo's hand-drawn sketch style, starring the Exo orb characters (Exo AI plus Flow OS, Deal OS, Finance, EXA, AURA AI, Exo Launch, Exo Concierge). Use whenever something needs to be explained visually, an Exa Gallery entry is requested, or an orb character is needed. Works with any agent or image tool, and has a mandatory spec -> render -> QA pipeline so output looks the same whoever runs it.
---

# Exo orbs: sketch explainers with the Exo characters

Agent-agnostic (Grok Bot, Claude, Cursor, Codex, a human). Plain markdown, SVG, JSON and Node scripts. Style adapted from **Ian Xiaohei Illustrations** by Ian (MIT); keep the attribution (`NOTICE.md`) in every published page footer.

## MANDATORY PIPELINE (do not skip, do not reorder)

1. **Pick the explainer `type`** (table below; unsure = `learning-exa`), then **write a scene spec for every drawing** (`references/scene-spec.md`, schema in `schema/scene.schema.json`): one `idea`, one physical `metaphor`, characters each with a `doing`, props, arrows, <= 4 free labels. No spec, no drawing.
2. **Use the canonical pieces only.** Characters come from `characters/exo-orbs-symbols.svg` via `<use href="#exo-orb-ID">`; objects come from `scripts/lib/props.mjs`. **Never redraw, trace or "improve" a character, and never paste your own SVG blob.** Need a new object? add it to `props.mjs`.
3. **Render with the scripts, not by hand.** `node scripts/build-explainer.mjs page.json --out page.html` (a page of 2-5 sections) or `node scripts/render-scene.mjs scene.json --png out.png`. The renderer rejects specs that break the limits (too many labels, text overlap, text too small, character not acting).
4. **Run the QA gate.** `node scripts/qa-explainer.mjs page.html` (details below). It must print `QA PASS`. Fix and rerun until it does. For raster art from an image model: `node scripts/qa-explainer.mjs --image sketch.png`.
5. **Only then deliver**, and say so: report the QA line and attach/link the 390px and 1280px screenshots it wrote. If QA cannot run (no Node/Chrome), say "UNVERIFIED" prominently instead of claiming it is fine.

Setup once: `cd exo-orbs && npm install` (installs `playwright-core` and `pngjs`; uses the system Chrome/Chromium, override with `CHROME_PATH`). `npm test` proves the gate still rejects the known bad-output classes.

## Explainer type = border color (REQUIRED)
Every page spec, scene spec and gallery entry has a required `type`. It draws a thin solid 5px border around the page (3px for the company-wide spectrum) so people know the kind of explainer at a glance. Most explainers are blue. **If unsure, use `learning-exa`.** Missing or unknown type = the builder refuses and QA fails; a border that does not match the type also fails QA. Source of truth: `characters/explainer-types.json`; legend image `characters/border-legend.png`; details `references/border-legend.md`.

| `type` | Border | Use for |
|---|---|---|
| `learning-exa` (DEFAULT) | EXA blue `#60A5FA` | gallery / overall learning, concepts, orientation |
| `learning-flow` | Flow OS navy `#1A2F6E` | task-learning: actions, doing, how-to for a job |
| `urgent` | red `#DC2626` | urgent/important: a process or workflow problem, a difficult issue (client, system), human or AI must take caution |
| `marketing` | Launch orange `#F97316` | marketing, content, brand |
| `sales` | Deal OS emerald `#10B981` | sales: pipeline, quotes, deals |
| `it-code` | beige `#C2AB74` | IT and code |
| `finance` | Finance green `#14532D` | pricing math, cash, books |
| `people` | AURA violet `#7C3AED` | hiring, talent, onboarding |
| `company-wide` | Google-style spectrum (blue `#4285F4`, red `#EA4335`, yellow `#FBBC05`, green `#34A853`) | strategy and anything spanning every department |

Red note: `urgent` uses the same red as the red callout ink in drawings. The border frames the whole page; a callout is one warning inside a drawing. Never use a red callout to say "this page is urgent": set `type: "urgent"`. Every page also shows a type chip with the name.

## The cast (`characters/roster.json` is the source of truth)

| id | Character | Color | Speaks for |
|---|---|---|---|
| `exo-ai` | **Exo AI** (the original blob, renamed) | obsidian `#0A0A0A` | orchestrator; default actor |
| `flow-os` | Flow OS | deep navy `#1A2F6E` | operations |
| `deal-os` | Deal OS | emerald `#10B981` | revenue / sales |
| `finance` | Finance | deep forest green `#14532D` | pricing math, cash, books |
| `exa` | **EXA** (Exo Academy) | sky blue `#60A5FA` | knowledge, training, SOPs, the gallery |
| `aura` | AURA AI | violet `#7C3AED` | people (hiring, talent, onboarding) |
| `launch` | Exo Launch | orange `#F97316` | marketing, content |
| `concierge` | Exo Concierge | pearl `#CBD5E1`, open ring | always-on care, monitoring |

Eyes stay on every orb: this internal comic library is exempt from the brand book's "no faces on Orbs" (public brand work still follows the brand book). Detail: `references/characters.md`.

## Choosing who is on stage
- **One character is the default** (Ian never uses more). Use the department the story is about.
- **Shared stages are allowed when the story spans departments**: Finance + Deal OS (pricing, revenue), EXA + Flow OS (SOPs), AURA + Flow OS (onboarding), Launch + Deal OS (campaign to pipeline), Exo AI + any one department (orchestration). Max **2** characters in a scene unless a third is truly needed; hard cap **3**, and the renderer and QA both enforce it.
- The primary actor is the department the sentence is about; the second hands something over or receives it. Concierge only watches from the edge or encloses the action.
- Each character appears once per scene, at a similar size, never overlapping.

## Page rules (enforced by the builder and QA)
2-5 sections, each: heading (<= 8 words), exactly one drawing, caption (<= 25 words), optional <= 4 short steps. Lede <= 40 words. No panel over 80 words. Required page fields: `id`, `type`, `eyebrow`, `title`, `lede`, `status`, `sections`. Status is `draft` or `promoted`. English by default. Fonts are embedded (Patrick Hand for sketch text, Atkinson Hyperlegible for body) and the hand-font stack ends in `sans-serif`, never `cursive`: a phone's generic cursive is what makes pages ugly.

## QA gate (`scripts/qa-explainer.mjs`)
Renders at 390px (mobile) and 1280px, saves full-page screenshots, and FAILS on: missing/unknown `type`, a border color that does not match the type (checked in CSS and in the rendered pixels), a missing/hidden border, a wrong border width (solid types 5px, company-wide 3px, tolerance 0.6px) or a missing type chip; sideways overflow; any non-Exo font as the first family, any `cursive`/`fantasy` fallback, external font/network requests, unloaded font faces; text-heavy panels (word caps, drawing must be >= 1.2x the text area on desktop and >= 170px tall on mobile); panels with no drawing; characters not drawn via canonical symbols (redrawn bodies/eyes, edited or missing sprite, dangling `<use>`); scene text smaller than 12px (labels) / 10px (slots) at 390px; text overlap or clipping; scenes with under 40% empty space or ink outside 1.2-10%. Exit code 1 on any FAIL.

## Image-generation path (optional, for richer art)
`node scripts/scene-to-prompt.mjs scene.json` prints a strict prompt from the spec. Attach `characters/svg/<id>.png` for every character as reference images (`references/prompt-template.md`). Then run `qa-explainer.mjs --image`. A generated image never replaces the spec step.

## Exa Gallery and promotion
Anything meant for the Exa Gallery also gets a JSON record (`references/exa-gallery-entry.md`, schema `schema/gallery-entry.schema.json`) with a required `type` (same as the page) and `status: draft | promoted`. Drafts are free to change; a **promoted** explainer is frozen and later gets a set-in-stone short video made from the same scene specs.

## Output voice
Short: how many drawings, what each explains, where saved, the QA result line, screenshots. Never claim a visual is done without the QA result.
