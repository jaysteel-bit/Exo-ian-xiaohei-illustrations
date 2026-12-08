# Exa Gallery entry format

Every sketch or explainer that should live in the Exa Gallery (Flow OS Routines page) ships as a pair: the image/page and a small JSON record, so the gallery is queryable.

```json
{
  "id": "2026-12-08__flow-os__needs-you-loop",
  "kind": "sketch | explainer | sop | character",
  "title": "Needs-you loop",
  "summary": "One sentence in plain words",
  "characters": ["exo-ai", "flow-os"],
  "departments": ["ops"],
  "tags": ["sop", "approvals"],
  "mode": "feature | sop | system | decision",
  "asset": "relative/path/to/file.png-or.html",
  "createdAt": "2026-12-08",
  "sourceRef": "path or URL of what it explains (PR, SOP, run id)",
  "status": "live | staged | draft"
}
```

`characters` values are ids from `characters/roster.json`; `departments` are namespaces from the same file.
