# Explainer type borders (legend)

![legend](../characters/border-legend.png)

Source of truth: `characters/explainer-types.json`. Border = thin solid 5px frame around the page (3px for the company-wide spectrum). Every page also shows a type chip with the name, so color is never the only signal.

| `type` | Border | Use for | Decided by |
|---|---|---|---|
| `learning-exa` (default) | `#60A5FA` EXA blue | Gallery and overall learning: how things work, orientation, concepts. The default, most explainers are this. | jay |
| `learning-flow` | `#1A2F6E` Flow OS navy | Task-learning: actions, doing, step-by-step how-to for a job. | jay |
| `urgent` | `#DC2626` alert red | Urgent and/or important: a problem in a business process or workflow, a difficult endeavor or issue (client, system, etc.) where a human or AI must take caution. | jay |
| `marketing` | `#F97316` Exo Launch orange | Marketing, content, campaigns, brand. | jay |
| `sales` | `#10B981` Deal OS emerald | Sales-specific: pipeline, quotes, customers, deals. | jay |
| `it-code` | `#C2AB74` beige | IT and code related: systems, repos, deploys, tooling. | jay (wrote "badge", read as beige) |
| `finance` | `#14532D` Finance forest green | Finance: pricing math, cash, books. | extension |
| `people` | `#7C3AED` AURA violet | People: hiring, talent, onboarding. | extension |
| `company-wide` | Google-style spectrum `#4285F4` `#EA4335` `#FBBC05` `#34A853` | Company-wide and strategy matters that span every department. | jay |

Rules
- `type` is required on every page spec and every gallery entry. Unsure? Use `learning-exa` (most explainers are blue).
- The builder refuses a missing/unknown type; the QA gate fails on a missing/unknown type, a border color that does not match the type, a missing/thick/hidden border, or a missing type chip.
- Urgent red is the same red as the red callout ink in drawings. Border = whole page; callout = one warning word inside a drawing. Do not use a red callout to mean "this page is urgent": set `type: "urgent"`.
- `company-wide` is a thin repeating diagonal gradient (blue, red, yellow, green) painted in the border box, still 3px wide (thinner than the solid borders).
- `it-code` beige is `#C2AB74`: darker than pale sand so a 5px line is visible on white (contrast about 2.2:1, like the light blue).
