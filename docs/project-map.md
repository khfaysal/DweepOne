# DweepOne project map

Verified against the repository on 25 November 2026. This page describes the code that exists now. Older proposal documents describe a larger target and should not be read as a list of finished features.

## What the project currently is

DweepOne is a Saint Martin's Island tourism prototype with three React/Vite panels and one shared Node.js API. The panels are separate builds in one repository. They share account and workspace components, MongoDB collections, and Cloudinary-backed image handling. Vite serves the API locally through `scripts/local-api.js`; production exposes the same `src/server/routes/` handlers through thin `api/` Vercel entry points.

```text
src/client/ (visitor UI) ──┐
src/vendor/ (business UI) ─┼── /api/* ── src/server/* ── MongoDB Atlas
src/super-admin/ (admin) ──┘                  └───── Cloudinary images
             └── src/shared/* components, request helper, panel links
```

## Repository layout

```text
src/
  client/          Visitor React/Vite panel
  vendor/          Vendor React/Vite panel
  super-admin/     Administrator React/Vite panel
  server/          Shared backend services and routes/
  shared/          Shared UI, request helpers and password policy
api/               Thin Vercel entry points
scripts/           Build, local API and maintenance tools
tests/             Unit and integration tests
docs/              Project guides, specifications and reference documents
```

Keep application code in `src/`. Shared browser code must not import server modules. Root configuration files, the dependency lockfile and environment files support all three panels. Generated `dist/` and `node_modules/` directories are ignored by Git.

## Directory ownership map

| Path | Responsibility | Main files |
| --- | --- | --- |
| `src/client/` | Visitor landing page, service categories, public PlasticLoop report form, contact directory and emergency dialog | `src/main.jsx`, `src/styles.css`, `src/providerData.js` |
| `src/vendor/` | Vendor registration, business applications, approved-business inventory, date pricing, photos and manual reservations | `VendorPanel.jsx`, `Inventory.jsx`, `Reservations.jsx` |
| `src/super-admin/` | Business review, account/team management, reservation lookup and audit history | `SuperAdminPanel.jsx` |
| `src/shared/` | Shared sign-in UI, workspace widgets, request helper, branding, cross-panel links and styles | `panels/Account.jsx`, `panels/Workspace.jsx`, `request.js`, `links.js` |
| `api/` | Vercel entry points that re-export the shared route handlers | `auth.js`, `businesses.js`, `vendor.js`, `admin.js`, `images.js` |
| `src/server/` | Route handlers in `routes/`, MongoDB connection/transactions, authentication/session logic, business/booking rules, HTTP handling, image validation/upload | `database.js`, `auth.js`, `platform.js`, `http.js`, `images.js` |
| `scripts/` | Local API adapter, Vite panel configuration, image inventory/migration and admin provisioning | `local-api.js`, `panel-config.js`, `migrate-images.js`, `create-admin.js` |
| `tests/` | Node tests for accounts, dashboards, images and migration | `*.test.js` |
| `docs/` | Operational notes and contributor records | `panels.md`, `accounts.md`, `image-backend.md`, `Faysal.md`, `Nadim.md` |
| Repository root | Root Vite build, npm scripts, dependency lockfile, environment template and deployment configuration | `package.json`, `vite.config.js`, `.env.example`, `vercel.json` |

## Main flows

1. A visitor browses categories and a public contact directory in `src/client/`. Most category cards are descriptive content; the visitor site does not yet submit bookings to the API.
2. Visitors can submit PlasticLoop reports without an account. A vendor registers through `src/shared/panels/Account.jsx` and `/api/auth`, then can submit multiple business applications through `/api/businesses`.
3. An admin provisioned with `npm run admin:create` uses `src/super-admin/` and `/api/admin` to approve, request corrections, reject, suspend or reactivate businesses. Admin roles include owner, reviewer and support, with different access.
4. An approved vendor uses `src/vendor/` and `/api/vendor` to manage room types, restaurant menu/seating, or other services; set availability and date-specific price/capacity; upload photos; record and cancel direct reservations. Reservation writes use MongoDB transactions and a common business revision lock to guard capacity.
5. `/api/images` manages general image records. Images are stored in Cloudinary and metadata in MongoDB. The homepage hero and ferry use `src/client/src/image-manifest.json` when populated, with bundled PNG fallback. The manifest is currently empty (`{}`).

MongoDB collections in current code: `users`, `sessions`, `authAttempts`, `businesses`, `inventory`, `bookings`, `adminAuditLogs`, and `images`. Secrets belong in an ignored local environment file, based on `.env.example`.

## Implemented versus proposed

| Area | Current state |
| --- | --- |
| Visitor service browsing and contact directory | Approved vendor service catalogs and contact directory are implemented; public booking is not implemented |
| Customer account | Visitor portal removed; existing account records and API retained for compatibility |
| Vendor and admin panels | Implemented for business applications, review, inventory and manual reservations; live database use needs configured services |
| 3D GIS explorer | Cesium Island Explorer is implemented; reviewed public POIs use the Phase 7 API, but ten verified records remain unavailable. |
| PlasticLoop waste workflow and historical geography | Phase 8 provides a privacy-safe read layer and reviewed-snapshot gate; no report workflow or approved historical assets are available. See `docs/environment-sos-integration.md`. |
| SeaRoute and IslandSOS | SeaRoute displays approved vendor services. Island SOS has source-checked national contacts and an offline cache; island facilities still need review. |
| Ship QR entry and return tracking | Newly specified in `docs/ship-passenger-tracking.md`; ticket integration, scan UI/API and passenger dashboard are not implemented |
| Public activity booking, scuba eligibility, bilingual PWA | Proposed; not implemented in the current code |

The capstone proposal in `docs/frontend-documentation.md` suggests Next.js, FastAPI and PostgreSQL/PostGIS. The running repository uses React/Vite, Node/Vercel functions and MongoDB. Treat a stack change as a separate team decision, not an already completed migration.

## Run and verify

- Use the Node version required by project documentation (Node 24), then run `npm ci` at the root.
- Start `npm run dev` at the root for the client, or run `npm run dev` inside `src/client/`, `src/vendor/`, and `src/super-admin/` in separate terminals. Their local ports are 5173, 5174 and 5175.
- Run `npm test` and `npm run build` at the root. Database integration tests are skipped unless `TEST_MONGO_URI` points at a disposable local replica set. Panel-specific build commands are documented in `docs/panels.md`.
- Refer to `docs/accounts.md`, `docs/image-backend.md`, and `docs/panels.md` for detailed behavior and configuration.

## Documents to read in order

1. This map for the current implementation.
2. `docs/SRS.md` for the consolidated product requirements.
3. `docs/work-tracker.md` for simultaneous work.
4. `docs/panels.md`, `docs/accounts.md`, `docs/image-backend.md` for implemented operations.
5. `docs/ship-passenger-tracking.md` and `docs/plasticloop-geography.md` for newly proposed modules.
6. `docs/threePannelDocumentation.md` and `docs/backendDocumentation.md` for earlier implementation briefs.
7. `docs/frontend-documentation.md` for the proposed capstone scope, which is broader than the current code.
