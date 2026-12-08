# Image-generation prompt (one sketch per call, any tool)

Fill the brackets. Keep everything else. Generate each sketch separately; never combine several in one image.
Pull `{CHARACTER}` fields from `characters/roster.json`.

```
A 16:9 landscape explanatory sketch, in English.
Pure white background, thin black hand-drawn ink lines with a slight wobble, lots of empty space (at least 35%).
Main character: "{CHARACTER.name}", a small solid {CHARACTER.color.name} ({CHARACTER.color.base}) bean-shaped creature
with two white dot eyes, thin legs, a curved window-pane reflection on its upper body, deadpan expression.
{IF concierge: an open pearl-silver ring with two small dark dot eyes on the band, thin legs, a faint champagne glint inside the ring.}
It earnestly [CORE ACTION].
Metaphor: [ONE IDEA in one sentence].
{OPTIONAL second character, same rules, its own color.}
Add 3-6 short handwritten English notes (2-6 words each): [NOTE 1 (red)], [NOTE 2 (orange)], [NOTE 3 (blue)].
Red only for problems/key reminders, orange only for paths/arrows, blue only for system notes. Black for everything else.
No title text, no corner labels, no flowchart boxes, no UI screenshots, no gradients, shadows or textures,
not cute, not a commercial illustration, not a slide.
```

Edits: "Edit the provided image. Remove only [text]. Preserve everything else exactly."
If the tool supports reference images, attach `characters/svg/<id>.svg` (rasterised) and say "match this character exactly".

## Shot list format (when no image is wanted yet)
`placement | topic | core meaning | structure type | actor(s) | what the actor does | suggested notes`
