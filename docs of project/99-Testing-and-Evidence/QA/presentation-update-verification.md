# Presentation simplification verification — 13 December 2026

Documentation-only update on `dev`. The original planning folder is now `99-Testing-and-Evidence/Planning-Archive`; test evidence is retained, not deleted. The current handbook starts with project overview.

- All 20 feature guides remain indexed once by implemented/partial status.
- All 17 original Mermaid chapters remain; Mermaid 11.17.2 parsing passes 17/17.
- Local links and regenerated gallery synchronization are checked with `tools/check-navigation.py`.
- `npm test`: 122 passed, zero failed, five skipped.
- `npm run build`: all three production panel builds passed.
- `npm run test:routing`: one passed with permission for its localhost listener.
- Navigation: 2,472 local links, all 20 feature entries and gallery synchronization passed; 797 Markdown anchor references checked with zero errors.
- `git diff --check`: passed. Application source, API code and package files are unchanged.
- Browser diagram rendering and SVG download inspection remain NOT RUN; internet is required for the gallery renderer.
- Live provider/database operations remain unverified; credential values were not read or copied.

Historical authoring scripts are frozen to prevent stale-model regeneration. The earlier audit checker retains historical snapshot assumptions and is not the acceptance gate for this reorganization. The navigation and Mermaid tools use the new layout.

[Presentation home](../../README.md)
