# Exo orb characters

Authority chain: `Exo Enterprise/assets/brand/Department-Orb-Specs.md` (colors, essences, roles) and `EXO-AI-Character-Spec.md` (Exo AI), then `company-ssot/17-brand-book-v3.md` section 11 ("Departmental Orb characters remain an internal explanatory library"). `characters/roster.json` mirrors them for tools.

Two families, deliberately different:
- **Brand orbs** (glossy 3D obsidian spheres, in the brand book): the premium, public-facing identity. Use for brand, VSL, marketing.
- **Sketch orbs** (this skill): the same cast drawn as the hand-drawn bean character, for internal explainers, SOPs and Exa Gallery. Internal only; not part of the public offer menu.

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
| exa | Exo Academy (EXA) | `#60A5FA` | `#3B82F6`-`#60A5FA` | small cloud | Clarity | knowledge |
| aura | AURA AI | `#7C3AED` | `#5B21B6`-`#7C3AED` | nebula dots + swirl | Discernment | hr |
| launch | Exo Launch | `#F97316` | `#EA580C`-`#F97316` | flame (yellow to red) | Projection | brand |
| concierge | Exo Concierge | `#CBD5E1` | `#CBD5E1`-`#E2E8F0` | champagne glint | Vigilance | ops-wide |

Namespaces are draft: `Exo Enterprise/product-PRD/diff-vocabulary.md` wins. Update `roster.json` when it disagrees.

## Open design questions
- Brand book v3 says "avoid faces on Orbs". The sketch family keeps the original blob's white dot eyes (that is what makes it a character). Decide whether the sketch family is exempt (internal explainer library) or goes eyeless.
- The org also has non-product departments (customer-success, design, engineering, finance, knowledge-research, leadership, legal, marketing, operations, people, product, sales). They have no orb yet. To add one: append an entry to `roster.json` with `"kind": "department"`, pick a color not already used, run the build.
