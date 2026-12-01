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

| T-007 | Consolidate application code under src and update imports, tooling and documentation | Codex | `dev` (local) | `src/`, `api/`, `scripts/`, `tests/`, `docs/`, `package.json`, `vite.config.js` | Review; not committed | 2026-11-25 | — |

| T-019 | Space-to-island arrival camera animation | Codex | `feat/island-arrival-flight` | `src/client/src/explorer/`, `tests/arrival-flight.test.js`, `docs/work-tracker.md` | Review; 35 tests passed, 2 skipped; production build passed; browser animation not visually verified; not committed | 2026-12-01 | — |

| T-020 | Dish-first food listings and vendor-defined categories across all portals | Codex | `feat/food-menu-listings` | `src/shared/food-categories.js`, `src/vendor/VendorPanel.jsx`, `src/super-admin/SuperAdminPanel.jsx`, `src/shared/panels/WorkspaceVisuals.jsx`, `src/server/platform.js`, `src/server/routes/businesses.js`, `src/client/src/FoodPage.jsx`, `tests/food-listings.test.js`, `docs/work-tracker.md` | Review; 37 tests passed, 2 skipped; production build and routing passed; existing listings need dish names entered by vendor; not committed | 2026-12-02 | — |

| T-021 | Replace My Businesses selector with all service posts and review totals | Codex | `feat/food-menu-listings` | `src/vendor/VendorPanel.jsx`, `docs/work-tracker.md` | Review; production build passed; all posts have scoped edit/delete/photo actions and review status; not committed | 2026-12-02 | — |

| T-022 | Move service application form into Add Services navigation beside Reservations | Codex | `feat/food-menu-listings` | `src/vendor/VendorPanel.jsx`, `docs/work-tracker.md` | Review; production build passed; not committed | 2026-12-02 | — |

| T-023 | Client restaurant table booking with vendor availability and in-app notifications | Codex | `feat/food-menu-listings` | `api/table-reservations.js`, `src/server/table-reservations.js`, `src/server/routes/table-reservations.js`, `src/client/src/`, `src/vendor/`, `scripts/local-api.js`, `tests/`, `docs/` | Review; 41 tests passed, 3 database tests skipped; production build and routing passed; live database/browser verification pending; not committed | 2026-12-02 | — |

| T-024 | Compact restaurant links at bottom of Food & Drinks and dedicated restaurant detail/booking pages | Codex | `feat/food-menu-listings` | `src/client/src/FoodPage.jsx`, `src/client/src/RestaurantReservations.jsx`, `src/client/src/restaurant-reservations.css`, `src/client/src/main.jsx`, `src/server/routes/table-reservations.js`, `docs/restaurant-reservations.md` | Review; production build passed; not committed | 2026-12-02 | — |

| T-025 | Named table selection and exact-table notifications | Codex | `feat/food-menu-listings` | `src/shared/restaurant-tables.js`, `src/server/table-reservations.js`, `src/server/routes/table-reservations.js`, `src/client/src/RestaurantReservations.jsx`, `src/client/src/restaurant-reservations.css`, `src/vendor/TableReservations.jsx`, `tests/table-reservations*`, `docs/restaurant-reservations.md` | Review; build passed; 43 tests passed, 3 database tests skipped; live booking verification pending; not committed | 2026-12-02 | — |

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
