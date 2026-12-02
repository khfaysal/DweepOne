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

| T-018 | Resolve dev1 merge with master, preserve explorer and consolidated source layout | Codex | `dev1` | `src/`, `api/`, `scripts/`, `tests/`, `docs/project-map.md`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 72 tests passed, 2 skipped; production build and routing passed; merge not committed | 2026-12-01 | — |

| T-007 | Consolidate application code under src and update imports, tooling and documentation | Codex | `dev` (local) | `src/`, `api/`, `scripts/`, `tests/`, `docs/`, `package.json`, `vite.config.js` | Review; not committed | 2026-11-25 | — |

| T-019 | Space-to-island arrival camera animation | Codex | `feat/island-arrival-flight` | `src/client/src/explorer/`, `tests/arrival-flight.test.js`, `docs/work-tracker.md` | Review; 35 tests passed, 2 skipped; production build passed; browser animation not visually verified; not committed | 2026-12-01 | — |

| T-020 | Dish-first food listings and vendor-defined categories across all portals | Codex | `feat/food-menu-listings` | `src/shared/food-categories.js`, `src/vendor/VendorPanel.jsx`, `src/super-admin/SuperAdminPanel.jsx`, `src/shared/panels/WorkspaceVisuals.jsx`, `src/server/platform.js`, `src/server/routes/businesses.js`, `src/client/src/FoodPage.jsx`, `tests/food-listings.test.js`, `docs/work-tracker.md` | Review; 37 tests passed, 2 skipped; production build and routing passed; existing listings need dish names entered by vendor; not committed | 2026-12-02 | — |

| T-021 | Replace My Businesses selector with all service posts and review totals | Codex | `feat/food-menu-listings` | `src/vendor/VendorPanel.jsx`, `docs/work-tracker.md` | Review; production build passed; all posts have scoped edit/delete/photo actions and review status; not committed | 2026-12-02 | — |

| T-022 | Move service application form into Add Services navigation beside Reservations | Codex | `feat/food-menu-listings` | `src/vendor/VendorPanel.jsx`, `docs/work-tracker.md` | Review; production build passed; not committed | 2026-12-02 | — |

| T-023 | Client restaurant table booking with vendor availability and in-app notifications | Codex | `feat/food-menu-listings` | `api/table-reservations.js`, `src/server/table-reservations.js`, `src/server/routes/table-reservations.js`, `src/client/src/`, `src/vendor/`, `scripts/local-api.js`, `tests/`, `docs/` | Review; 41 tests passed, 3 database tests skipped; production build and routing passed; live database/browser verification pending; not committed | 2026-12-02 | — |

| T-024 | Compact restaurant links at bottom of Food & Drinks and dedicated restaurant detail/booking pages | Codex | `feat/food-menu-listings` | `src/client/src/FoodPage.jsx`, `src/client/src/RestaurantReservations.jsx`, `src/client/src/restaurant-reservations.css`, `src/client/src/main.jsx`, `src/server/routes/table-reservations.js`, `docs/restaurant-reservations.md` | Review; production build passed; not committed | 2026-12-02 | — |

| T-025 | Named table selection and exact-table notifications | Codex | `feat/food-menu-listings` | `src/shared/restaurant-tables.js`, `src/server/table-reservations.js`, `src/server/routes/table-reservations.js`, `src/client/src/RestaurantReservations.jsx`, `src/client/src/restaurant-reservations.css`, `src/vendor/TableReservations.jsx`, `tests/table-reservations*`, `docs/restaurant-reservations.md` | Review; build passed; 43 tests passed, 3 database tests skipped; live booking verification pending; not committed | 2026-12-02 | — |

| T-026 | Resolve food-menu PR conflicts against master while preserving map and restaurant functionality | Codex | `feat/food-menu-listings` | `src/client/src/explorer/`, `src/client/src/main.jsx`, `tests/panel-routing.js`, `docs/work-tracker.md` | Review; 86 tests passed, 3 database tests skipped; build and routing passed; merge not committed | 2026-12-02 | — |

| T-027 | Match dish and restaurant typography across client, admin and vendor listings | Codex | `feat/food-menu-listings` | `src/shared/ServiceListingHeading.jsx`, `src/shared/service-listing-heading.css`, `src/client/src/FoodPage.jsx`, `src/super-admin/SuperAdminPanel.jsx`, `src/vendor/VendorPanel.jsx`, `docs/work-tracker.md` | Review; shared heading used in food cards, admin review/dialog/provider lists and vendor portfolio; production build passed; not committed | 2026-12-02 | — |
| T-028 | Remove Rickshaw Vans and Easy-bikes from client ride section | Antigravity | `feat/food-menu-listings` | `src/client/src/RidePage.jsx`, `src/client/src/main.jsx`, `docs/work-tracker.md` | Review; 86 tests passed (3 database tests skipped), production build and routing test passed; not committed | 2026-12-02 | — |
| T-029 | Remove Biryani, Regular Meals and Restaurants from client Food & Drinks | Antigravity | `feat/food-menu-listings` | `src/client/src/FoodPage.jsx`, `src/client/src/main.jsx`, `docs/work-tracker.md` | Review; 86 tests passed (3 database tests skipped), production build and routing test passed; not committed | 2026-12-02 | — |
| T-030 | Remove Guided Snorkeling and Certified Scuba from client Sea Experiences | Antigravity | `feat/food-menu-listings` | `src/client/src/SeaPage.jsx`, `src/client/src/main.jsx`, `docs/work-tracker.md` | Review; 86 tests passed (3 database tests skipped), production build and routing test passed; not committed | 2026-12-02 | — |
| T-031 | Simplify SeaRoute to last section and add no-login daily incoming visitor QR counter with welcome banner | Antigravity | `feat/food-menu-listings` | `src/shared/qr.js`, `src/server/sea-route-visitors.js`, `src/server/routes/sea-route-visitors.js`, `api/sea-route-visitors.js`, `scripts/local-api.js`, `src/client/src/SeaRoutePage.jsx`, `src/client/src/main.jsx`, `src/client/src/styles.css`, `tests/sea-route-visitors.test.js`, `docs/work-tracker.md` | Review; 89 tests passed (3 database tests skipped), production build and routing test passed; not committed | 2026-12-02 | — |

| T-032 | Shorten 3D island arrival from 12 to 3.5 seconds (revised user preference) | Codex | `fix/island-arrival-speed` | `src/client/src/explorer/arrivalFlight.js`, `tests/arrival-flight.test.js`, `docs/island-explorer.md`, `docs/work-tracker.md` | Review; 2 targeted tests and all-panel production build passed; browser visual check pending; remote fetched, PR inspection unavailable (`gh` missing); not committed | 2026-12-02 | — |

| T-033 | Save QR arrivals from 6 AM–6 PM, retain totals until next 6 AM; automatic refresh | Codex | `fix/island-arrival-speed` (existing branch, per user) | `src/server/sea-route-visitors.js`, `src/server/routes/sea-route-visitors.js`, `src/client/src/SeaRoutePage.jsx`, `tests/sea-route-visitors.test.js`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; 4 targeted tests, all-panel production build and routing test passed; live database/browser checks pending; remote fetched; PR inspection unavailable (`gh` missing); not committed | 2026-12-02 | — |

| T-034 | Visitor total in an Explorer-style hero card and simpler SeaRoute arrival UI | Codex | `master` (existing branch, per user) | `src/client/src/useVisitorCount.js`, `src/client/src/VisitorCount.jsx`, `src/client/src/visitor-count.css`, `src/client/src/SeaRoutePage.jsx`, `src/client/src/main.jsx`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; compact visitor card above Food & Drinks follows responsive dock layout; 4 counter tests and production build passed; browser visual check pending; no new branch; not committed | 2026-12-02 | — |

| T-035 | Clarify and animate main service dock | Codex | `master` (existing branch, per user) | `src/client/src/main.jsx`, `src/client/src/service-dock.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; 4 counter tests, production build and routing passed; browser visual review pending; no new branch; not committed | 2026-12-02 | — |

| T-036 | Enlarge and raise hero headline; remove eyebrow, description and hero action | Codex | `master` (existing branch) | `src/client/src/main.jsx`, `src/client/src/styles.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; homepage composition reviewed; headline enlarged and raised; production build and routing passed; browser visual review pending; not committed | 2026-12-02 | — |

| T-037 | Enlarge visitor card by 1.15% and add subtle walking visitors | Codex | `master` (existing branch) | `src/client/src/VisitorCount.jsx`, `src/client/src/visitor-count.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; 4 counter tests and production build passed; reduced-motion styling included; browser visual review pending; not committed | 2026-12-02 | — |

| T-038 | Enlarge visitor card another 1.25%, improve walking animation and remove two top navigation links | Codex | `master` (existing branch) | `src/client/src/main.jsx`, `src/client/src/VisitorCount.jsx`, `src/client/src/visitor-count.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; 4 counter tests, production build and routing passed; browser visual review pending; not committed | 2026-12-02 | — |

| T-039 | Swap Travel notice and My account navigation positions | Codex | `master` | `src/client/src/main.jsx`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; production build and routing passed; not committed | 2026-12-02 | — |

| T-040 | Move visitor count directly below 3D Explorer | Codex | `master` | `src/client/src/main.jsx`, `src/client/src/visitor-count.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; production build and routing passed; browser visual review pending; not committed | 2026-12-02 | — |

| T-041 | Move location note to upper right, remove Bangla/How we serve buttons and increase count-card spacing | Codex | `master` | `src/client/src/main.jsx`, `src/client/src/visitor-count.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; production build and routing passed; browser visual review pending; not committed | 2026-12-02 | — |

| T-042 | Add relevant background photos to all five service cards (40% opacity) | Codex | `master` | `src/client/src/main.jsx`, `src/client/src/service-dock.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; production build and routing passed; browser visual review pending; not committed | 2026-12-02 | — |

| T-043 | Remove service-card background photographs to restore readability | Codex | `master` | `src/client/src/main.jsx`, `src/client/src/service-dock.css`, `docs/frontend-documentation.md`, `docs/work-tracker.md` | Review; production build and routing passed; not committed | 2026-12-02 | — |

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
