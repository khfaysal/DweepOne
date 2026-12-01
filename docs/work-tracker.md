# Two-person work tracker

This file is the shared task index. Each member records detailed contributions in their own file: `docs/Faysal.md` or `docs/Nadim.md`. The existing Faysal file is a historical contribution note; Nadim's file is currently empty. Neither file establishes current code ownership. Agree on an owner for each task before editing.

## Live task board

Add one row when work starts. The owner writes the exact paths they expect to change, so the other member can spot overlap. Keep rows after completion as a short history.

| ID | Task and outcome | Owner | Branch | Files or directories reserved | Status | Last update (date) | PR / commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-001 | Create current project map and team tracking guide | Codex | `dev1` (local) | `docs/project-map.md`, `docs/work-tracker.md` | Done locally; not committed | 2026-11-24 | — |
| T-002 | Specify ship QR boarding and return tracking | Codex | `dev1` (local) | `docs/ship-passenger-tracking.md`, `docs/project-map.md`, `docs/work-tracker.md`, `docs/frontend-documentation.md` | Done locally; not committed | 2026-11-24 | — |
| T-003 | Confirm ticket issuer, QR integration and current entry policy with authorized operators | Unassigned | — | External agreement; no code reserved | Planned | 2026-11-24 | — |
| T-004 | Specify PlasticLoop historical geography view | Codex | `dev1` (local) | `docs/plasticloop-geography.md`, `docs/project-map.md`, `docs/work-tracker.md`, `docs/frontend-documentation.md` | Done locally; not committed | 2026-11-25 | — |
| T-005 | Select and review historical island imagery and map layers | Unassigned | — | Dataset and asset paths to be agreed | Planned | 2026-11-25 | — |
| T-006 | Consolidate project requirements into a short SRS | Codex | `dev1` (local) | `docs/SRS.md`, `docs/project-map.md`, `docs/work-tracker.md` | Done locally; not committed | 2026-11-25 | — |
| T-007 | Island Explorer phase 6 location discovery and map markers | Codex | `dev1` (local) | `client/src/explorer/`, `shared/Brand.jsx`, `shared/iconPaths.js`, `tests/locations.test.js`, `docs/location-explorer.md`, `docs/work-tracker.md`, `AGENTS.md` | Done locally; not committed | 2026-11-26 | — |
| T-008 | Complete Phase 6 responsive sidebar, layer controls and OSM lodging categories | Codex | `dev1` (local) | `client/src/explorer/CesiumViewer.jsx`, `client/src/explorer/LocationExplorer.jsx`, `client/src/explorer/locationCategories.js`, `client/src/explorer/locationData.js`, `client/src/explorer/locationMarkers.js`, `client/src/explorer/explorer.css`, `client/src/explorer/IslandExplorer.jsx`, `tests/locations.test.js`, `docs/location-explorer.md`, `docs/work-tracker.md` | Done locally; not committed | 2026-11-26 | — |
| T-009 | Phase 7 reviewed place API, submissions and map integration | Codex | `dev1` (local) | `server/places.js`, `shared/locationCategories.js`, `api/places.js`, `api/vendor-places.js`, `api/admin-places.js`, `scripts/local-api.js`, `client/src/explorer/`, `client/src/main.jsx`, `tests/places.test.js`, `tests/locations.test.js`, `tests/panel-routing.js`, `docs/island-places-backend.md`, `docs/location-explorer.md`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; release data blocked by unverified POIs and unavailable MongoDB DNS | 2026-11-26 | — |
| T-010 | Phase 8 safe PlasticLoop, history and Island SOS integration | Codex | `dev1` (local) | `server/wasteMap.js`, `api/waste-map.js`, `api/admin-waste-map.js`, `scripts/local-api.js`, `client/src/explorer/`, `client/src/sos/`, `client/public/history/`, `client/public/sos/`, `client/public/sos-offline-sw.js`, `client/src/main.jsx`, `tests/environment-map.test.js`, `tests/panel-routing.js`, `docs/environment-sos-integration.md`, `docs/plasticloop-geography.md`, `docs/island-explorer.md`, `docs/project-map.md`, `docs/work-tracker.md` | Review; safe integration verified locally (40 tests passed, 2 skipped; build and routing passed); release data/workflows pending | 2026-11-28 | — |
| T-011 | Phase 9 Island Explorer optimization and testing | Codex | `dev1` (local) | `client/src/explorer/CesiumViewer.jsx`, `client/src/explorer/LocationExplorer.jsx`, `client/src/explorer/renderGeography.js`, `tests/locations.test.js`, `docs/island-explorer-testing.md`, `docs/work-tracker.md` | Review; 41 tests passed, 2 skipped; build/routing passed; lint and browser/device checks unavailable | 2026-11-28 | — |
| T-012 | Phase 10 Island Explorer verification and documentation | Codex | `dev1` (local) | `docs/island-explorer.md`, `docs/SRS.md`, `README.md`, `docs/work-tracker.md` | Review; docs and capstone workflow updated; 41 tests passed, 2 skipped; build/routing passed; remote fetch unavailable (`.git/FETCH_HEAD` read-only); FR-07 data and live/device checks pending | 2026-11-28 | — |
| T-013 | Repair ion imagery, terrain and building rendering/status | Codex | dev1 (local) | client/src/explorer/CesiumViewer.jsx, client/src/explorer/BuildingVisualization.jsx, client/src/explorer/buildingLayers.js, docs/island-explorer.md, docs/work-tracker.md | Review; 22 targeted tests and production build passed; live rendering blocked by ion HTTP 403 | 2026-11-30 | — |
| T-014 | Isolated Google Photorealistic 3D coverage test | Codex | dev1 (local) | client/src/explorer/CesiumViewer.jsx, client/src/explorer/BuildingVisualization.jsx, client/src/explorer/buildingLayers.js, client/src/explorer/photorealisticMode.js, client/src/explorer/explorer.css, tests/photorealistic-mode.test.js, docs/island-explorer.md, docs/work-tracker.md | Review; 25 targeted tests and build passed; ion asset 2275207 HTTP 401, browser GPU unavailable; coverage unverified | 2026-11-30 | — |
| T-015 | Repair Island Explorer provider and photorealistic failures | Codex | dev1 (local) | client/src/explorer/CesiumViewer.jsx, client/src/explorer/BuildingVisualization.jsx, client/src/explorer/photorealisticMode.js, client/src/explorer/providerError.js, tests/photorealistic-mode.test.js, docs/island-explorer.md, docs/work-tracker.md | Review; 26 targeted tests and build passed; ion INVALID_TOKEN for all four assets, browser WebGL screenshot unavailable | 2026-11-30 | — |
| T-016 | Correct Cesium ion authentication with fresh local token | Codex | dev1 (local) | client/src/explorer/buildingLayers.js, tests/buildings.test.js, docs/island-explorer.md, docs/work-tracker.md | Review; all four assets HTTP 200, 26 targeted tests and production build passed; browser rendering not rechecked | 2026-12-01 | — |
| T-017 | Collect island-wide OSM POIs and provide repeatable refresh | Codex | dev1 (local) | `scripts/refresh-island-pois.mjs`, `client/public/geography/pois.geojson`, `tests/pois.test.js`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 36 unverified OSM POIs, 50 tests passed, 2 skipped, build passed; field/business review pending | 2026-12-01 | — |
| T-018 | Render Phase 1 POIs in Cesium with labels, filters and selection | Codex | dev1 (local) | `client/src/explorer/CesiumViewer.jsx`, `client/src/explorer/LocationExplorer.jsx`, `client/src/explorer/locationMarkers.js`, `client/src/explorer/poiData.js`, `client/src/explorer/photorealisticMode.js`, `client/src/explorer/explorer.css`, `tests/locations.test.js`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 18 targeted tests and build passed; browser screenshots unavailable in headless Chrome/Edge | 2026-12-01 | — |
| T-019 | Interactive POI detail cards and safe actions | Codex | dev1 (local) | `client/src/explorer/LocationExplorer.jsx`, `client/src/explorer/locationData.js`, `client/src/explorer/poiData.js`, `client/src/explorer/explorer.css`, `tests/locations.test.js`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 17 targeted tests, routing and production build passed; no bookable approved services in current API | 2026-12-01 | — |
| T-020 | Integrate imported POIs with reviewed places, vendor/admin workflows and public API | Codex | dev1 (local) | `server/places.js`, `server/poiImport.js`, `api/pois.js`, `api/vendor-places.js`, `api/admin-places.js`, `scripts/import-island-pois.mjs`, `scripts/local-api.js`, `shared/panels/PlaceForm.jsx`, `super-admin/Places.jsx`, `super-admin/SuperAdminPanel.jsx`, `vendor/Places.jsx`, `vendor/VendorPanel.jsx`, `client/src/explorer/locationData.js`, `client/src/explorer/poiData.js`, `tests/places.test.js`, `tests/locations.test.js`, `tests/panel-routing.js`, `docs/island-places-backend.md`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 57 tests passed, 2 skipped, build and routing passed; live MongoDB import blocked by DNS | 2026-12-01 | — |
| T-021 | Resolve dev1 source-layout merge while retaining Explorer POIs and team panels | Codex | dev1 (local) | `api/admin-places.js`, `api/vendor-places.js`, `api/pois.js`, `scripts/local-api.js`, `scripts/import-island-pois.mjs`, `src/server/routes/`, `src/server/poiImport.js`, `src/shared/panels/PlaceForm.jsx`, `src/client/src/explorer/poiData.js`, `src/vendor/`, `src/super-admin/`, `tests/locations.test.js`, `tests/places.test.js`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 79 tests passed, 2 skipped; production build and routing passed; merge conflicts staged, no commit | 2026-12-02 | — |
| T-022 | PlasticLoop Phase 1 sourced historical carousel and admin publishing | Codex | dev1 (local) | `src/client/src/PlasticLoopHistory.jsx`, `src/client/src/main.jsx`, `src/client/src/styles.css`, `src/super-admin/PlasticLoopHistory.jsx`, `src/super-admin/SuperAdminPanel.jsx`, `src/server/plasticloop-history.js`, `src/server/routes/*plasticloop-history.js`, `src/server/images.js`, `api/*plasticloop-history.js`, `scripts/local-api.js`, `tests/plasticloop-history.test.js`, `tests/panel-routing.js`, `docs/plasticloop-geography.md`, `docs/work-tracker.md` | Review; 9 targeted tests passed, 1 MongoDB skip; routing and production build passed; sourced uploads pending | 2026-12-02 | — |

| T-018 | Resolve dev1 merge with master, preserve explorer and consolidated source layout | Codex | `dev1` | `src/`, `api/`, `scripts/`, `tests/`, `docs/project-map.md`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 72 tests passed, 2 skipped; production build and routing passed; merge not committed | 2026-12-01 | — |

| T-007 | Consolidate application code under src and update imports, tooling and documentation | Codex | `dev` (local) | `src/`, `api/`, `scripts/`, `tests/`, `docs/`, `package.json`, `vite.config.js` | Review; not committed | 2026-11-25 | — |

Use `Planned`, `In progress`, `Review`, `Blocked`, or `Done` for status. Add a new row for the next task rather than changing the meaning of an old one. If both members need the same file, split the change by component/function or have one member finish and merge first; put that sequence in the task rows.

## Daily coordination

1. Before starting, fetch the latest remote state, inspect this board and open pull requests, then write your task row and planned file paths. Tell the other member about any shared-file change.
2. Create a separate branch per task from the latest agreed integration branch. The local checkout currently has `dev1` and `master` at the same commit; agree whether `dev1` or a remote `dev` branch is the integration branch before branching. Do not both develop on one shared branch.
3. Keep a separate clone or Git worktree per person. Git branches alone do not protect uncommitted changes when both people edit the same working directory.
4. Commit your work on your task branch and open a pull request. Review changed files, run relevant checks and merge one overlapping change at a time. Pull the integrated branch before starting or rebasing the next task. Never use `git reset --hard` or force push to resolve an overlap.
5. Update your own contributor note with date, task ID, changed files, result, checks and PR/commit reference. Mark the board row `Done` after integration. The board is a coordination aid; Git commits and PRs are the permanent record.

### Entry to copy into your personal note

```md
## YYYY-MM-DD — T-###: short task name
- Branch / PR:
- Files changed:
- What changed:
- Checks run:
- Handoff or remaining work:
```

## Areas that need explicit coordination

| Area | Why overlap matters |
| --- | --- |
| `src/client/src/main.jsx` and `src/client/src/styles.css` | Visitor features and styling currently share large files. Two simultaneous edits can conflict. |
| `src/shared/`, `src/server/auth.js`, `src/server/routes/auth.js` | Changes affect all three panels and account/session behavior. |
| `src/server/platform.js`, `src/server/routes/vendor.js`, `src/server/routes/admin.js` | Business status, inventory and booking rules cross src/vendor/admin boundaries. |
| `package.json`, `package-lock.json`, `.env.example`, `scripts/panel-config.js` | Dependencies, environment variables and build configuration affect every panel. |
| `src/client/src/image-manifest.json` and `scripts/migrate-images.js` | Image migration changes generated frontend references and external assets. |

No fixed person owns these areas yet. Put the current owner and file reservation on the live board for each task.
