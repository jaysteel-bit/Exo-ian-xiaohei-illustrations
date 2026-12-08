# Flow OS integration (draft, not applied to any repo)

Where it fits (found in `flow-os/app/(dashboard)/routines/page.tsx`): the **Exa Gallery** tab. Internally it is `activeTab === "templates"`, currently 12 hardcoded `<TemplateCard>`s (the tab badge says 18). That tab is the natural home for an orb-character library.

Cleanest integration, smallest change:
1. Copy `exo-orbs/characters/` into `flow-os/public/exo-orbs/` (static export friendly: Flow OS desktop is `output: "export"`, so no API route needed).
2. Add `ExaGalleryOrbs.tsx` (below) and render it inside the Exa Gallery tab above the template grid, or as a sub-tab `Templates | Characters | Explainers`.
3. Later: replace the hardcoded template list with a `gallery.json` index written by the `exo-orbs` skill (see `references/exa-gallery-entry.md`), so new sketches/explainers appear automatically.

`ExaGalleryOrbs.tsx` is an untested sketch; the real file would follow Flow OS conventions (glass-card, lucide) in `components/routines/`.
