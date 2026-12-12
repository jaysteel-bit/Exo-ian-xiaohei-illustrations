# Exo orb characters

Authority chain: `Exo Enterprise/assets/brand/Department-Orb-Specs.md` (colors, essences, roles) and `EXO-AI-Character-Spec.md` (Exo AI), then `company-ssot/17-brand-book-v3.md` section 11 ("Departmental Orb characters remain an internal explanatory library"). `characters/roster.json` mirrors them for tools.

Two families, deliberately different:
- **Brand orbs** (glossy 3D obsidian spheres, in the brand book): the premium, public-facing identity. Use for brand, VSL, marketing.
- **Sketch orbs** (this skill): the same cast drawn as the hand-drawn bean character, for internal explainers, SOPs and Exa Gallery. Internal only; not part of the public offer menu.

## Face exemption (decided by Jay)
Brand book v3 section 11 says "avoid faces on Orbs". The sketch family is the **internal comic-character library** (explainers, SOPs, Exa Gallery) and is **exempt**: every orb keeps the white dot eyes. Public/brand work (VSL, site, campaigns) still uses the glossy faceless brand orbs and follows the brand book.

## Shared rules (all orbs)
- Bean body, thin legs, white dot eyes, slightly irregular outline (geometry inherited from the original blob so old `<use href="#xh">` references swap 1:1).
- Curved window-pane reflection on the upper body, tinted lighter than the body.
- Color is the differentiator; each has one small "inner substance" mark on the lower body.
- Exo AI is opaque black with no inner mark. Concierge is an open ring, never a sphere.

## Per character
| id | Name | Base color | Range in spec | Inner mark | One word | Namespace (draft) |
|---|---|---|---|---|---|---|
| exo-ai | Exo AI | `#0A0A0A` | same | none | Presence | none |
| flow-os | Flow OS | `#1A2F6E` | `#0D1B4A`-`#1A2F6E` | slow wave lines | Foundation | ops |
| deal-os | Deal OS | `#10B981` | `#047857`-`#10B981` | crystal facets | Momentum | sales |
| finance | Finance (new) | `#14532D` | `#14532D`-`#166534` | stacked champagne coins + tick | Discipline | finance |
| exa | EXA (Exo Academy) | `#60A5FA` | `#3B82F6`-`#60A5FA` | small cloud | Clarity | knowledge |
| aura | AURA AI | `#7C3AED` | `#5B21B6`-`#7C3AED` | nebula dots + swirl | Discernment | hr |
| launch | Exo Launch | `#F97316` | `#EA580C`-`#F97316` | flame (yellow to red) | Projection | brand |
| concierge | Exo Concierge | `#CBD5E1` | `#CBD5E1`-`#E2E8F0` | champagne glint | Vigilance | ops-wide |

Namespaces are draft: `Exo Enterprise/product-PRD/diff-vocabulary.md` wins. Update `roster.json` when it disagrees.

## Finance color (why `#14532D`)
Needed: deep, rich green that cannot be mistaken for Deal OS emerald `#10B981`. Candidates compared by CIE76 distance to the other orbs: `#065F46` (nearest orb: Deal OS at 39), `#166534` (Deal OS at 34, too close), `#064E3B` (Exo AI black at 37, too close), **`#14532D` (nearest: Deal OS at 43, Exo AI at 44)**. It is a different hue (about 142 degrees vs 160 for emerald) and much darker (CIE L 31 vs 63), so it reads as forest green next to emerald, and still lighter than black. Inner mark: a stack of three champagne coins and a check tick. Range `#14532D`-`#166534`. Namespace `finance` is in Flow OS's target model but not in the orb spec: confirm against `diff-vocabulary.md`.

## People (AURA AI)
AURA AI's department is **People** (hiring, talent, onboarding). Namespace stays `hr` until the vocabulary says otherwise.

## Sharing a stage
Orbs may share a scene when the story crosses departments. Good pairs: Finance + Deal OS (pricing, quotes, revenue), EXA + Flow OS (SOPs, artifacts), AURA + Flow OS (onboarding), Launch + Deal OS (campaign to pipeline), Exo AI + any department. Rules: default 1 character, normally 2, hard cap 3; one primary actor (the department the sentence is about); similar sizes; no overlap; Concierge only at the edge or enclosing.

## Open design questions
- The org also has non-product departments (customer-success, design, engineering, finance, knowledge-research, leadership, legal, marketing, operations, people, product, sales). They have no orb yet (Finance is the first of them to get one). To add another: append an entry to `roster.json` with `"kind": "department"`, pick a color not already used, run the build.
