# Exa Gallery entry format

Every sketch or explainer that should live in the Exa Gallery (Flow OS Routines page) ships as a pair: the image/page and a small JSON record, so the gallery is queryable.

```json
{
  "id": "2026-12-08__flow-os__needs-you-loop",
  "kind": "sketch | explainer | sop | character",
  "type": "learning-exa",
  "artifactId": "EXA-20261211-001",
  "date": "2026-12-11",
  "nextStep": "Open the Exa Gallery and find one artifact",
  "typeDetail": { "source": "Flow OS routines" },
  "title": "Needs-you loop",
  "summary": "One sentence in plain words",
  "characters": ["exo-ai", "flow-os"],
  "departments": ["ops"],
  "tags": ["sop", "approvals"],
  "mode": "feature | sop | system | decision",
  "asset": "relative/path/to/file.png-or.html",
  "createdAt": "2026-12-08",
  "sourceRef": "path or URL of what it explains (PR, SOP, run id)",
  "status": "draft | promoted",
  "qa": { "result": "PASS", "ranAt": "2026-12-10", "screens": ["qa/x-390.png", "qa/x-1280.png"] },
  "promotion": null
}
```

`type` is REQUIRED: one of `learning-exa | learning-flow | urgent | marketing | sales | it-code | finance | people | company-wide` (the page border; legend in `references/border-legend.md`). Unsure: `learning-exa`. It must equal the `type` in the page spec. Schema: `schema/gallery-entry.schema.json`.

`characters` values are ids from `characters/roster.json`; `departments` are namespaces from the same file.

`artifactId`, `date`, `nextStep` and `typeDetail` are copied from the page's `exo-artifact` JSON block (`<script type="application/json" id="exo-artifact">` in the page head), so the gallery index can be built by reading that block instead of parsing the drawings. Rules per type (urgent: owner + deadline; learning-flow: sopRef) are in `SKILL.md` "Artifact strip".

## Status and promotion
- `draft` (default): can be edited or replaced freely.
- `promoted`: an explainer that proved useful as a lasting artifact. It is frozen (same scene specs, same wording) and later gets a fixed short video made from those scene specs. **The video step is not built yet**; promotion only records intent. When promoted, fill:
```json
"status": "promoted",
"promotion": { "promotedAt": "2026-12-20", "approvedBy": "jay", "reason": "used in 3 onboardings", "videoAsset": null }
```
- Only entries whose `qa.result` is `PASS` may be promoted. Keep the scene specs next to the asset so the video can be generated from them.
- The old values `live | staged` are retired; map `live` -> `promoted`, `staged` -> `draft`.
