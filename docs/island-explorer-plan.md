# 3D Island Explorer implementation plan

**Project:** DweepOne / Smart Saint Martin  
**Status:** Analysis and proposal only; no explorer has been implemented  
**Repository reviewed:** 25 November 2026  
**Target area:** Saint Martin's main island, Chera Dwip, and surrounding coastal waters

## Purpose and scope decision

Build a geographically placed, interactive visitor view with a real map coordinate system, a navigable 3D globe, and at least ten reviewed points of interest (POIs). A visitor should be able to select a place, see its source and positional/model accuracy, and open a relevant DweepOne listing when one exists. The same places must be available in an accessible list.

The older capstone proposal describes a **selected-region** 3D scene. This request expands the geographic *view* to the full main island, Chera Dwip, and nearby waters. It does **not** imply a survey-grade mesh of every building, a verified live shoreline, underwater bathymetry, or live marine conditions. A future SRS update should explicitly record this scope change. `docs/SRS.md` currently excludes survey-accurate 3D coverage.

### Status at a glance

| Capability | Current repository | Explorer target |
| --- | --- | --- |
| Homepage globe | CSS/SVG visual and preview dialog | Open a working explorer route |
| Island map/3D scene | None | CesiumJS scene covering the agreed area |
| Place data | Static service/contact content, no mapped POI set | At least 10 reviewed georeferenced POIs |
| Listings | Vendor applications and inventory exist; public visitor directory is static | Link approved, mapped businesses where available |
| Reservations | Vendor-entered direct reservations | Keep existing flow; customer map-to-booking depends on planned FR-05 |
| PlasticLoop and SOS | Category content and emergency links only | Possible later map layers; outside this explorer release |

## 1. Current repository architecture

There is **no README file** in this checkout. The current-code guide is `docs/project-map.md`; `docs/SRS.md` is the requirements baseline. I also reviewed `docs/accounts.md`, `docs/panels.md`, `docs/image-backend.md`, `docs/ship-passenger-tracking.md`, `docs/plasticloop-geography.md`, `docs/work-tracker.md`, contributor notes, the two root implementation briefs, and `docs/frontend-documentation.md`. The last document is an older proposal: its Next.js/FastAPI/PostGIS stack is **not** the implemented stack. The inspected installation reports Node 24.14.1, React 19.3.1, Vite 8.3.8 and MongoDB driver 6.22.0; root `package.json` uses `latest` for React/Vite and the lockfile fixes the installed versions.

| Layer | Implemented structure and behavior |
| --- | --- |
| Build/runtime | Node.js 24, one root `package.json` and lockfile, React and Vite. Root `npm run build` builds three panels into `dist/`. Child panel packages have their own Vite scripts. |
| Visitor | `src/client/`, chiefly `src/main.jsx`, `src/styles.css`, `src/providerData.js`; landing page, service categories, static contact directory, login/register/account, emergency dialog. |
| Vendor | `src/vendor/`; business applications, approved-business inventory, date pricing/capacity, images, direct/manual reservations and cancellation. |
| Administrator | `src/super-admin/`; business review, account/team access, reservation lookup and audit history. |
| Shared UI | `src/shared/`; branding, panel links, request helper, account screens, workspace widgets and styles. |
| API and rules | `api/` has auth, businesses, vendor, admin and image handlers. `src/server/` has MongoDB, sessions, authorization, business/booking rules, HTTP helpers and Cloudinary image support. Vite serves these handlers locally through `scripts/local-api.js`; deployment uses Vercel functions. |
| Database | MongoDB collections used in code: `users`, `sessions`, `authAttempts`, `businesses`, `inventory`, `bookings`, `adminAuditLogs`, `images`. There is no POI/geography collection or `2dsphere` index. |
| Deployment | `vite.config.js`, `scripts/panel-config.js`, `scripts/build-panels.js`, and `vercel.json` build/route the three panels. Local ports are 5173 (visitor), 5174 (vendor), and 5175 (admin). Vercel serves staff HTML at `/vendor` and `/admin`. |

`src/client/src/main.jsx` uses a small **hash router**, not React Router. Existing routes include `/#/service/stay`, login/register and account. The homepage globe button opens `explorer-preview`, whose text states that a 3D model is unavailable; it then sends users to “Explore & Enjoy.” The globe is a visual entry point, not a GIS renderer. No Cesium, Three.js, map component, GeoJSON, terrain, imagery, or glTF asset exists in source. `src/client/src/styles.css` includes the globe's glass/glow styling, responsive rules, and reduced-motion rules. Both visitor and staff panels already have mobile layout styles; a full-screen map needs its own small-screen layout and keyboard alternative.

Authentication uses server-checked sessions, role checks, business ownership, and administrator grants. `GET /api/businesses` is **vendor-owned**, not a public catalog endpoint; `/api/vendor` is also protected. Business applications store a text `location`, not verified coordinates. An approved business therefore cannot safely appear on a map merely by reusing the existing string. The visitor service directory in `providerData.js` is static and is not joined to MongoDB listings. The visitor UI does not yet create customer bookings, despite FR-05 in the SRS.

FR-07 is **planned** and requires at least ten curated POIs, relevant listing links, and labels for model accuracy and data provenance. NFR-04 requires keyboard access and a list alternative. NFR-06 requires source/date/uncertainty labels for geography. PlasticLoop waste reports and historical comparison, offline SOS, and ship QR tracking are documented but not implemented. The PlasticLoop historical view is a separate time-comparison feature; its snapshots should not be mistaken for the explorer's current base map.

## 2. Existing pieces to reuse

- Keep the current globe CTA and visual treatment, replacing its preview action with navigation after the explorer works. Keep the visitor header/brand, service pages and account routes intact.
- Add one hash route such as `/#/island-explorer` to the existing route parser. Use an ordinary link/button for back navigation and deep links; preserve browser back/forward behavior and avoid replaying the welcome animation on a direct explorer link.
- Use `src/shared/request.js` for API calls and `src/shared/Brand.jsx` for branding/icons where suitable. Use the current CSS tokens, focus styles and reduced-motion conventions; give the map controls their own scoped styles.
- Use the existing MongoDB connection helper, HTTP wrapper and admin session/role checks for curated geography endpoints. Reuse business IDs and approved status for listing links, without exposing vendor-only records or bookings.
- Use the current Node test harness, routing test, and root build scripts. Add focused tests when implementation begins.

## 3. Required dependencies and build changes

| Item | Why | Timing |
| --- | --- | --- |
| `cesium` (root runtime dependency) | Globe, imagery/terrain, camera, markers, GeoJSON and glTF display. Use CesiumJS directly inside a React component. | Implementation phase |
| `vite-plugin-static-copy` (root dev dependency) | Make Cesium's Workers, ThirdParty, Assets and Widgets available in local and production Vite builds. | Implementation phase |
| Existing `react`, `vite`, `mongodb` | Already installed and suitable for the first release. | Reuse |
| Optional imagery/terrain/model provider | Geographic content, subject to coverage, license and budget checks. | Data decision before release |

Cesium's [official Vite guide](https://cesium.com/blog/2024/02/13/configuring-vite-or-webpack-for-cesiumjs/) requires the Widgets CSS, those four static directories, and a matching `CESIUM_BASE_URL`. Add the copy plugin to the **client** Vite build path in `scripts/panel-config.js` (and root config as needed), merging with its existing `define` and plugins so src/vendor/admin builds still work. Verify root build and Vercel preview: the worker URLs must resolve from the visitor origin. Lazy-load the Cesium route so the large engine is absent from the homepage's initial JavaScript. A second React wrapper library is unnecessary unless the direct integration becomes hard to maintain. Do not install any package during this planning phase.

## 4. Proposed files and folders

The following are **proposed**, not present now. Keep the three-panel structure.

```text
src/client/src/
  explorer/
    IslandExplorer.jsx        # route, loading/error states, map + list layout
    CesiumScene.jsx           # viewer setup, camera, lifecycle, WebGL handling
    PlaceList.jsx             # accessible POI search/list/detail alternative
    placeLayers.js            # POI styling and selection, no private data
    explorer.css              # scoped desktop/mobile/control styles
  main.jsx                    # add route and wire existing globe CTA
src/shared/
  ...                         # reuse request/brand; change only if justified
api/
  places.js                   # public, approved, bounded POI read
  admin-places.js             # authorized curation later; optional first release
src/server/
  places.js                   # validation, projections, indexes, approval rules
src/client/public/ or curated asset host/
  explorer/                   # only licensed, versioned small GeoJSON/GLB assets
tests/
  places.test.js              # API permissions/validation, if DB implementation
  explorer-routing.test.js    # deep link and route behavior
docs/
  island-explorer-data.md     # later dataset register, licenses and verification
```

Begin with an immutable reviewed GeoJSON fixture if Atlas or admin tooling is not ready; move to a curated `places` collection once the data workflow is agreed. Avoid maintaining two conflicting “source of truth” copies. Do not put Cesium engine files into Git; let the build copy them from the locked npm dependency.

## 5. Frontend integration strategy

1. **Entry and route.** Add `/#/island-explorer`, deep-link support, a clear “Back to island” action, and a nav item if user testing shows the globe alone is hard to discover. Replace the preview dialog only when the route passes acceptance checks.
2. **Geographic scene.** Create the Cesium viewer after the route mounts, set the initial camera from a reviewed WGS84 area of interest that contains the main island, Chera Dwip and a defined coastal buffer, and destroy the viewer on unmount. Allow pan/zoom/tilt and reset-to-island. A continuous 3D geographic base can cover the area while detailed 3D models remain selective.
3. **Places and discovery.** Display at least ten reviewed, selectable POIs. Each detail card shows name, category, source, observation/verification date, positional confidence, and whether the visible 3D shape is measured, approximate, illustrative, or absent. Open a corresponding public listing only if the link exists and is approved. Do not promise live availability or checkout from the map until customer reservations are implemented.
4. **Accessible fallback.** Keep the POI list visible or one control away. Support keyboard-only selection, focus return from details, readable labels, and a text list when WebGL, network or ion content fails. Do not trap focus inside the canvas. Follow the existing reduced-motion preference.
5. **Performance and mobile.** Load Cesium on demand, defer optional 3D Tiles/models, cap pixel ratio on lower-end devices, use request-based rendering where appropriate, and avoid excessive marker/label draw calls. Test portrait mobile controls, touch gestures and list-first behavior. Show a useful loading state, source credits and failure message. Avoid showing a blank canvas as success.

## 6. Backend and database integration strategy

Start with a public `GET /api/places` endpoint (or versioned static GeoJSON for the first spike). Return only **approved and public** records in a bounded area, with pagination/limit and a field projection that excludes internal notes, contacts and private locations. Keep map reading public; continue to require normal staff authentication for edits. For a DB-backed release, a `places` document could contain:

```json
{
  "name": "Reviewed POI name",
  "category": "landmark",
  "geometry": { "type": "Point", "coordinates": [90.0, 20.0] },
  "status": "approved",
  "source": { "title": "Source name", "url": "https://example.org", "observedAt": "YYYY-MM-DD", "license": "reviewed license" },
  "accuracy": { "position": "approximate", "model": "illustrative" },
  "businessId": null,
  "verifiedAt": "YYYY-MM-DD"
}
```

The numeric coordinates above are **schema placeholders, not Saint Martin coordinates**. GeoJSON uses `[longitude, latitude]` in WGS84; validate range, area, schema, URL, source, status and revision before publishing. Add a `2dsphere` index on `geometry` and an index supporting `status` plus map reads. Use a stable place ID and a separately reviewed `businessId` link. A linked business must still be approved at read time; handle suspension or deletion gracefully. Never automatically geocode a vendor's free-text `location` or display a private/precise PlasticLoop report location.

For editing, either use a reviewed fixture/seed process with PRs initially, or add `api/admin-places.js` behind explicit owner/reviewer permission and audit logging. The existing admin `grants` do not include a geography permission, so define it deliberately rather than treating every admin as an editor. Do not write to `businesses` merely to attach a POI. Later, a separate approved coordinate field on business listings can be added after verification. The explorer does not require a new reservation or payment API.

## 7. External geographic data and assets

| Candidate | Intended use | Required check |
| --- | --- | --- |
| Cesium ion imagery and World Terrain | Geographic base and elevation where coverage is useful | Inspect actual island imagery/date/resolution, terrain quality, account quota and permitted use. Terrain may be too coarse for a low island. |
| OpenStreetMap (OSM) extract | Candidate roads, coastline, buildings and place names for manual curation | Verify each feature against a second source/field knowledge; record OSM attribution, extraction date and ODbL obligations. OSM completeness can vary. |
| Cesium OSM Buildings | Optional 3D building context | Test local coverage and heights before committing; empty or approximate buildings are possible. Do not advertise them as measured. |
| Authorized local survey/government/open data | Better shoreline, POI positions or elevation if available | Confirm rights, coordinate reference system, date and uncertainty; get owner approval for release. |
| Team-created or licensed GLB/glTF | Selected landmarks, structures or visitor orientation cues | Keep author/license/version, coordinate, scale and orientation metadata; label illustrative models. Consider 3D Tiles only when many models need streaming. |
| Coastal imagery | Surface context around both islands | Do not infer safe routes, tide state, reef condition or underwater depth. |

Cesium's [OSM Buildings example](https://cesium.com/learn/cesiumjs-learn/cesiumjs-interactive-building/) shows the capability, not guaranteed Saint Martin coverage. The [Cesium ion attribution guide](https://cesium.com/learn/ion/content-usage-and-attribution-guide/) requires visible credits for ion and third-party assets; Google Photorealistic 3D Tiles have separate terms and logos, so they are optional only after a licensing review. OSM data and OSM's public tile service have different rules: the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) prohibits bulk tile downloads/prefetch and requires visible attribution; [OSM copyright](https://www.openstreetmap.org/copyright) describes the ODbL data license. Prefer a permitted provider or curated extract rather than using the community tile server as an unrestricted production CDN.

## 8. Technical limits, security and licensing

- **Coverage and accuracy:** Public imagery, terrain, coastline and OSM buildings may be incomplete or dated. Tides and coastal erosion change the visible edge. Use a reviewed area boundary and dated source labels; do not portray an approximate model as survey accuracy. No underwater bathymetry is included.
- **Cesium ion access:** A browser token is visible to visitors. Create a dedicated token with minimum `assets:read`, restrict allowed app URLs and selected assets, and keep upload/write scopes server-side. Cesium's [token guide](https://cesium.com/learn/ion/cesium-ion-access-tokens/) advises separate scoped tokens. Check current ion plan, usage limits and commercial terms before production use; avoid the default token in production.
- **Third-party availability:** An ion outage, blocked WebGL, weak mobile GPU or poor network must produce the POI list and clear retry/fallback controls. Cached SOS is a separate planned feature; the explorer should not claim offline map availability.
- **Privacy and safety:** Do not expose accounts, bookings, passenger movements, precise waste report points, private business notes or unapproved listings through a public map. Marine visuals are contextual, not navigational advice. Keep TLS verification and attribution displays intact.
- **Deployment:** Validate Cesium workers/assets under both local Vite and the root Vercel build, production base URL, CORS/CSP settings if present, and the `/vendor` and `/admin` routes. Client variables prefixed `VITE_` are public at build time. The current `.env.example` only lists MongoDB and panel URL variables; add any new public viewer configuration there during implementation, while keeping server secrets server-side.

## 9. Implementation phases and two-person coordination

| Phase | Deliverable and gate | Suggested ownership |
| --- | --- | --- |
| 0. Scope/data audit | Agree area polygon/coastal buffer, 10+ POIs including Chera Dwip, source/license register, model accuracy labels, ion/imagery coverage check. Record the selected-region scope change for a later SRS update. | GIS/data owner |
| 1. Technical spike | Cesium route in an isolated branch, verified local/production static assets and scoped token, camera and fallback. Measure load and device behavior before committing to optional layers. | Frontend owner |
| 2. Explorer experience | Globe CTA, scene, POI selection, list/details, mobile and keyboard UX, credits and errors. | Frontend owner |
| 3. Curated data/API | Reviewed POI fixture or `places` collection, read endpoint, projection/index/validation, approved business linking; editor workflow only if needed. | Backend/GIS owner |
| 4. Visual depth | Add only useful licensed models, terrain/buildings/imagery after coverage and accuracy review. | GIS owner, frontend integration review |
| 5. Integration/release | Cross-panel routing/build checks, tests, accessibility/performance review, provenance audit and preview demo. Consider future PlasticLoop layer only as a separate task. | Both; one integration owner |

The current `docs/work-tracker.md` asks each person to reserve exact paths and work on separate branches/worktrees. Before implementation, add task rows with owners. **High-conflict files:** `src/client/src/main.jsx`, `src/client/src/styles.css`, `package.json`, `package-lock.json`, `scripts/panel-config.js`, `.env.example`, and admin/API permission files. Give those files one owner per phase; the other person can concurrently prepare reviewed geographic data and the API in separate paths. Merge and test each shared-file change before the next edit. This document does not assign permanent ownership.

## 10. Tests and acceptance criteria

| Test area | Release acceptance evidence |
| --- | --- |
| Geographic scope | A reviewed area definition encloses the main island, Chera Dwip and the agreed coastal buffer. The reset camera shows both islands; a reviewer checks scene alignment against source imagery. |
| FR-07 POIs | At least 10 distinct, approved, selectable POIs; at least one on Chera Dwip. Every POI shows source, date and positional/model confidence. Relevant approved business links open; missing links are described honestly. |
| Data integrity/security | Public endpoint returns only approved, bounded fields and enforces limits; unapproved/suspended business links are hidden; unauthorized edits fail. Coordinate order/ranges and source metadata are tested. |
| Routing/build | Direct `/#/island-explorer` load, back/forward, existing service/account routes, client root build, src/vendor/admin builds, and Vercel preview assets all pass. No broken Cesium worker requests. |
| Accessibility | Keyboard can enter, select and leave places via list; screen reader labels convey the same POI facts; reduced motion works; WebGL-disabled mode provides a usable list. |
| Mobile/performance | Test a documented midrange mobile device and desktop on a documented network profile. Record first useful scene time, transferred bytes and interaction responsiveness; agree numeric release budgets after the phase-1 spike, then meet them or reduce asset weight. No blocking blank screen; optional models may load later. |
| Failure and licensing | Simulate ion/imagery/API failure; list and source information remain available. Credits are visible on mobile and desktop, and each published dataset/model has recorded rights and review date. |

Run `npm test`, `npm run test:routing`, and `npm run build` once code exists, plus focused browser checks. Database integration tests should use a disposable database; a successful local build alone does not prove Atlas connectivity or the accuracy of third-party geography.

## Manual prerequisites for the project team

1. Agree the precise geographic boundary/coastal buffer, the minimum useful detail, and whether selective models are illustrative or surveyed. Approve the broader scope before changing FR-07/SRS wording.
2. Select and verify at least ten real POIs, including Chera Dwip; provide coordinates, category, source URL/document, observation date, license, and an accuracy statement. Decide which business links are allowed and obtain vendor consent if needed.
3. Create or nominate a Cesium ion account if ion assets are chosen. Check current quota and terms, inspect actual island coverage, and create a dedicated browser token restricted to the intended assets and localhost/production origins. Provide asset IDs/configuration without committing a privileged token.
4. Obtain rights and metadata for any GLB/glTF models, survey/geographic layers or photography. Verify imagery date and shoreline suitability; do not use an unlicensed 3D model or imply it is measured.
5. Choose the data steward and one owner for each high-conflict file in `docs/work-tracker.md`. Confirm a usable development MongoDB/Atlas environment before DB-backed API integration. No database connection or provider coverage was tested during this documentation-only analysis.

