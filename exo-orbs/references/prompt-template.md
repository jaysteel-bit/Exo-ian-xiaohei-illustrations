# Image-generation prompt (hero art path only)

Default is the deterministic scene renderer (`references/scene-spec.md`). Use an image model only when richer art is wanted, and only through this strict path:

1. Write the scene spec first (`references/scene-spec.md`).
2. `node scripts/scene-to-prompt.mjs scene.json` prints the full prompt (style, exact characters, exact words, colour roles, forbidden list). Do not paraphrase it.
3. **Attach reference images**: `characters/svg/<id>.png` for each character in the spec. The prompt tells the model to copy them exactly. Without reference images the characters come out uglier and different every time.
4. One sketch per call, never several in one image.
5. Run `node scripts/qa-explainer.mjs --image out.png` (white background, ink 1.2-10%, at least 40% empty cells, drawing fills the frame). Regenerate on FAIL; the failing reason says what to change.
6. Text fixes: "Edit the provided image. Remove only [text]. Preserve everything else exactly."

## Style block (what the script emits, shown for reference)
```
A 16:9 landscape explanatory sketch, ONE image, in English.
Pure white background (no texture, grey, gradient, shadow). Thin black hand-drawn ink linework with a slight wobble.
At least 50% of the frame is empty white space. The drawing fills about 75-90% of the width.
Metaphor (draw this one physical image, nothing else): {metaphor}
Characters (use the attached reference images; keep exact shape, color and face): {from roster + spec}
Objects / arrows / handwritten text: exactly as listed in the spec, nothing else.
Orange only for arrows/paths, red only for the one warning, blue only for the system note.
Not allowed: PPT/infographic look, flowchart boxes, UI screenshots, cute mascot style, shading, gradients, extra characters, extra words.
```

## Shot list format (when no image is wanted yet)
`placement | topic | core meaning | structure type | actor(s) | what the actor does | suggested notes`
