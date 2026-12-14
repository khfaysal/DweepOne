# Repository audit — DweepOne

## Audit basis and scope

Date: 12 December 2026, Asia/Dhaka. Branch: `dev`. Commit: `6fcffe6085d65be37264d572ea2608a310d0faae`. Runtime used: Node `v24.21.0`, npm `11.19.0`.

This is the Stage 1 audit supporting a proposed documentation plan. It reviews application entry points, shared components, server modules and route handlers, database access and indexes, local datasets, deployment scripts, and existing tests. It does not assert that every UI has been exercised or that production services/data are healthy. Existing project prose was treated as historical context; implementation claims below are based on source and safe local checks. Secret environment values were not collected for this report.

The source inventory contains three frontend entry points, 19 server route modules, 12 deployable API entry files, 31 `*.test.js` files plus the panel-routing test, and 22 MongoDB collection names declared through literal or role-based collection access. These are code counts, not observations of a live database.

## Purpose and operational scope

DweepOne brings Saint Martin visitor information, local-provider discovery, service requests, restaurant table requests, provider operations, administrative review, island mapping, and environmental reporting into a coordinated application. Visitors can browse public information; clients sign in for their private requests; vendors manage their own services; administrators review listings and publish information.

The implementation is a prototype with working application flows and some data-dependent or incomplete capabilities. It is not demonstrated as a complete ticketing, payment, emergency dispatch, live weather, or measured shoreline-change system. A developer should not infer feature completeness from a menu label or old proposal.

## Architecture observed in source

| Area | Observed implementation | Primary evidence |
| --- | --- | --- |
| Client | React components, custom hash-based page selection, shared fetch wrapper, CSS, lazy-loaded Cesium feature | [client entry](../../../src/client/src/main.jsx), [request wrapper](../../../src/shared/request.js) |
| Vendor | Separate React entry and workspace for profile, business submissions, inventory, reservations, client requests and places | [vendor entry](../../../src/vendor/main.jsx), [workspace](../../../src/vendor/VendorPanel.jsx) |
| Super admin | Separate React entry; review, directories, audit, team access, place moderation, waste assignment, history photos and notices | [admin entry](../../../src/super-admin/main.jsx), [workspace](../../../src/super-admin/SuperAdminPanel.jsx) |
| Shared UI | Account forms, role-specific workspaces, upload widgets, categories, validation helpers and request inbox | [account](../../../src/shared/panels/Account.jsx), [workspace primitives](../../../src/shared/panels/Workspace.jsx), [inbox](../../../src/shared/ServiceRequestInbox.jsx) |
| Backend | JavaScript Node request handlers; shared method/body/origin checking; not an Express application | [HTTP boundary](../../../src/server/http.js), [local adapter](../../../scripts/local-api.js), [API entries](../../../api) |
| Persistence | Native MongoDB driver, cached collection/index initialization, transaction helper; no Mongoose schema layer | [database](../../../src/server/database.js), [account storage](../../../src/server/account-storage.js) |
| Deployment | Vite builds client at `/`, vendor under `/vendor/`, admin under `/admin/`; Vercel rewrites multiplex API URLs into existing functions | [build script](../../../scripts/build-panels.js), [Vercel config](../../../vercel.json), [panel config](../../../scripts/panel-config.js) |

Local development supports separate panel ports (5173/5174/5175); production uses same-origin panel paths. Browser service requests are JSON calls to `/api/...`. Images/video are delivered separately from Cloudinary. The browser loads map-provider assets and bundled geographic files directly. A single monolithic deployment diagram would obscure these different paths.

## Actors and access boundaries

- **Anonymous visitor:** public catalogs, map/POIs, travel notices, historical photos, public restaurant directory, generalized waste areas and SOS information. Waste intake and the arrival-count submission endpoint also accept unauthenticated requests; this must be documented explicitly.
- **Customer:** account/profile, service requests and restaurant table reservations scoped to their identity.
- **Vendor:** own businesses, profile, inventory, operational bookings, incoming client requests and location submissions.
- **Super admin owner:** full administrative scope, staff management, waste review/assignment, photo publishing and travel notices.
- **Reviewer:** business and geography review plus audit visibility as permitted by the relevant routes.
- **Support:** account and reservation lookup under the main admin grant table.
- **Collector:** assigned precise waste reports. Collector assignment is implemented; a complete field-collection completion workflow was not found.
- **Image-maintenance operator:** the standalone image registry uses `IMAGE_ADMIN_TOKEN` for writes; it is not the same as panel-cookie authorization.

Permission evidence: [admin grants](../../../src/server/routes/admin.js), [place permissions](../../../src/server/places.js), [waste permissions](../../../src/server/wasteMap.js), [history publishing](../../../src/server/routes/admin-plasticloop-history.js), [notices](../../../src/server/routes/admin-travel-notices.js), [image registry](../../../src/server/routes/images.js).

## Authentication findings

[Authentication](../../../src/server/auth.js) uses salted scrypt password hashes, timing-safe checks, random opaque session tokens whose hashes are stored in MongoDB, seven-day sessions, expiration indexes, account-disable/epoch checks, and panel-specific cookies. Cookies are HttpOnly/SameSite=Lax; production/preview conditions use Secure `__Host-` cookies. Main roles are `customer`, `vendor`, and `super_admin`; administrator access levels are distinct from roles.

Registration permits customer/vendor accounts, not arbitrary administrator creation. Customer password lengths are 12–128; vendor/admin lengths are 8–32, as implemented in [password policy](../../../src/shared/password-policy.js). Database-backed rate limits cover authentication attempts. Most POST routes apply JSON and browser-origin checks through the shared HTTP wrapper; the image registry has its own handler and must be described separately.

[Google authentication](../../../src/server/google-auth.js) is client-only, verifies ID tokens through `google-auth-library`, binds the credential to a short-lived browser nonce/challenge, and requires an explicit authenticated link to an existing matching client account. Google sign-in is optional configuration. Ordinary app sessions are not JWT bearer sessions. Live Google login was not performed in this audit.

## Persistence model and relationship boundaries

| Collection group | Declared collections | Meaning and relationship caveats |
| --- | --- | --- |
| Identity and sessions | `users`, `clients`, `vendors`, `superAdmins`, `sessions`, `authAttempts`, `googleLoginChallenges`, `googleIdentities` | `users` is a shared identity/email index, with role-specific account documents; legacy account reads remain supported. Sessions/Google identities link to account IDs; TTL indexes support cleanup. |
| Provider commerce | `businesses`, `inventory`, `bookings`, `serviceRequests`, `restaurantTables`, `tableReservations` | Businesses link to vendor IDs; inventory and operational bookings link to businesses/items. Client service requests are separate from operational `bookings`. Restaurant table capacity is pooled by vendor/owner ID, not independently by each dish listing. |
| Review/geography | `adminAuditLogs`, `places`, `wasteReports` | Places may link to a business; public publication checks both place review and linked business approval. Waste reports contain private contact/location data with a separate safe public aggregation. |
| Content/media | `plasticLoopHistory`, `travelNotices`, `images` | MongoDB stores metadata and Cloudinary references, not the uploaded image bytes. Drafts are excluded from public content queries; possession of a public CDN asset URL is a separate media-access question. |
| Arrival totals | `seaRouteDailyCounts`, `seaRouteVisitorScans` | Daily counter documents and optional scan-ID deduplication records; not passenger manifests or issued tickets. |

Relationships are enforced by application queries/transactions and selected indexes; they are not SQL foreign keys. `transaction()` requires an appropriate MongoDB deployment supporting transactions (for example, a replica set). Data types must be represented faithfully: most commerce references use ObjectIds, while some collector/report fields use string IDs. The future ERDs will label embedded subdocuments and scalar references rather than fabricate normalized tables.

## API inventory for full documentation

| Effective API URL(s) | Method(s) | Scope to document |
| --- | --- | --- |
| `/api/auth` | GET, POST | Session/profile, register/login/logout, Google challenge/sign-in/link and profile photo |
| `/api/businesses` | GET, POST | Public catalog query views; protected vendor applications/edits |
| `/api/vendor` | GET, POST | Vendor-owned profile, inventory, availability, photos and operational bookings |
| `/api/admin` | GET, POST | Role/access-specific review, directories, staff and audit operations |
| `/api/places`, `/api/pois` | GET | Public reviewed geography; place details through `places?id=...` |
| `/api/vendor-places`, `/api/admin-places` | GET, POST | Owned submission versus administrative moderation |
| `/api/table-reservations` | GET, POST | Public restaurant directory; authenticated availability, requests and decisions |
| `/api/service-requests` | GET, POST | Client/vendor-scoped pending requests, decisions, read status and cancellations |
| `/api/sea-route-visitors` | GET, POST | Public totals and scan submissions |
| `/api/waste-reports` | POST | Public waste-report intake |
| `/api/waste-map` | GET | Generalized, consented and reviewed public report groups |
| `/api/admin-waste-map` | GET, POST | Owner/collector precise views; owner review and assignment |
| `/api/plasticloop-history`, `/api/travel-notices` | GET | Public published content |
| `/api/admin-plasticloop-history`, `/api/admin-travel-notices` | GET, POST | Owner publishing operations |
| `/api/images` | GET, POST, PATCH, DELETE | Public non-archived registry reads; token-protected maintenance writes |

This table identifies route families, not a final request/response reference. Aliases and dispatchers must be shown accurately: [content dispatcher](../../../api/admin.js), [PlasticLoop dispatcher](../../../api/plasticloop.js), [reservation dispatcher](../../../api/table-reservations.js), [rewrites](../../../vercel.json).

## Business rules sampled and confirmed in source

1. Service requests derive their service type and owner from the approved business. Requests begin as pending; vendor confirmation requires an explicit availability check and a reply. Future bookings are bounded to 180 days; stays are 1–90 nights. IDs/revisions and idempotency keys prevent selected stale/repeated writes. [Source](../../../src/server/routes/service-requests.js).
2. Restaurant requests use Asia/Dhaka time and at least 30-minute intervals; same-day opening/closing hours, distinct table labels and confirmed overlapping occupancy are checked. Pending requests are not confirmed inventory holds. Confirmation rechecks availability under a transaction. [Sources](../../../src/server/table-reservations.js), [route](../../../src/server/routes/table-reservations.js).
3. Operational inventory supports room/menu/seating/service types; room prices support Thursday–Saturday weekend rules and per-date overrides. These bookings must not be conflated with the client request inbox. [Source](../../../src/server/platform.js).
4. Business moderation supports approval, rejection, correction, suspension and reactivation with revision checks and selected audit writes. Not every feature mutation is recorded in the shared audit collection. [Source](../../../src/server/routes/admin.js).
5. Geography requires valid island coordinates, source information and explicit review before public approval; scuba entries have additional evidence checks. Imported OSM data is not automatically verified. [Sources](../../../src/server/places.js), [importer](../../../src/server/poiImport.js).
6. Public waste groups suppress fewer than three eligible reports per approximately 1 km cell/category/status. Density requires at least 30 reports across five visible groups. Precise locations/contact data remain under owner/assigned-collector access. [Source](../../../src/server/wasteMap.js).
7. Photo history supports up to 30 published slots, chronological display, an optional exact date matching the supplied year, and automatic rotation. Travel notices validate priority, bounded text and optional HTTP(S) source links. [History](../../../src/server/plasticloop-history.js), [notices](../../../src/server/travel-notices.js).
8. The arrival reporting day rolls over at 06:00 Bangladesh time; incoming scans count until 18:00 and totals remain until the next 06:00. A scan ID is optional; the route does not authenticate a vessel/operator/ticket. [Counter](../../../src/server/sea-route-visitors.js), [route](../../../src/server/routes/sea-route-visitors.js).

## External services and datasets

- MongoDB: server-side persistence and transactions.
- Cloudinary: image/media storage, transformations and CDN delivery; source photo uploads and generated hero video are different publishing workflows.
- Google Identity Services: optional client sign-in. Maps links are separate destination/location links, not evidence of a Google Maps JavaScript API integration.
- Cesium/ion: optional imagery, terrain, buildings/photorealistic providers; OpenStreetMap/bundled imagery provides fallbacks.
- OSM: attributed source geography and optional import/refresh scripts. The checked-in `buildings.geojson` contains 1,245 footprints; `pois.geojson` contains 36 features. These counts do not imply surveyed buildings or live businesses.
- SOS directory: dated static contact metadata and cached reviewed facilities. The recorded verification date is source metadata; this audit did not revalidate current external emergency information.

Evidence: [dependency manifest](../../../package.json), [configuration names only](../../../.env.example), [map configuration](../../../src/client/src/explorer/islandMapConfig.js), [geography manifest](../../../src/client/public/geography/manifest.json), [SOS loader](../../../src/client/src/sos/sosData.js), [hero manifest](../../../src/client/src/hero-video.json).

## Verification performed now

| Check | Result | Evidence and limits |
| --- | --- | --- |
| Unit/validation/mock suite | **PASS**: 117 passed, 0 failed; 5 skipped, 122 discovered | [Raw log](evidence/unit-tests.txt). Database test environment variables were explicitly unset. Mocked tests do not prove live service health. |
| Five MongoDB integration cases | **NOT RUN** | Accounts; cross-panel dashboards; Google account linking; service requests; table reservations. No disposable replica-set URI was provided for this run. |
| Three-panel production build | **PASS** | [Raw log](evidence/production-build.txt). Builds local deployable artifacts; does not deploy them. |
| Built panel/API routing | **PASS**: 1 test | [Raw log](evidence/panel-routing.txt). Local temporary server, not a live Vercel smoke test. |
| Browser/device/accessibility/live playback | **NOT RUN** | No current browser evidence was collected. Earlier task reports are not treated as a new successful check. |
| Live MongoDB, Cloudinary upload, Google sign-in, ion coverage | **NOT RUN** | Avoided production writes and live-account interaction. |
| Mermaid rendering | **NOT RUN** | Initial audit had no parser installed. Approved generation later passed syntax parsing for all 17 diagrams; see the [final QA report](../QA/documentation-quality-report.md). Visual rendering remains unverified. |
| Lint, security penetration test, load test and coverage percentage | **NOT RUN** | No lint/coverage script or executed performance/security audit supports such claims. |

Safe commands: `env -u TEST_MONGO_URI -u TEST_ALLOW_REMOTE -u MONGODB_URI -u MONGODB_DATABASE npm test`, `npm run build`, and `npm run test:routing`. Reports are saved only in this folder. No migrations, administrative writes, media uploads or remote GitHub changes were run.

## Findings to carry into the plan and proposed backlog

- **Documentation drift:** the existing README still describes customer booking and some PlasticLoop workflows as pending, although routes/UI now exist. The new documentation should explain the discrepancy without modifying old files in this task.
- **Arrival-count trust:** public scan submissions and optional deduplication cannot establish unique verified passengers. A trusted operator/ticket boundary and atomicity of scan registration/counter updates deserve a proposed engineering issue, not an unsupported completion claim.
- **Historical feature separation:** the homepage archive is implemented; the map's [historical manifest](../../../src/client/public/history/manifest.json) has no snapshots. Its [validator](../../../src/client/src/explorer/historicalData.js) requires three reviewed/aligned images. Measured shoreline change remains outside demonstrated functionality.
- **Map data limits:** building heights may be illustrative; approved landmark models/photorealistic coverage are not demonstrated by a build. Public POI verification must not be inferred from the local OSM dataset.
- **Environmental workflow gap:** intake, approval and assignment exist; a complete collector completion/proof/reward flow was not found. API output still includes a pending workflow indicator.
- **Reservation models:** three separate models need distinct explanations. The admin reservation directory reads operational `bookings`; it should not be described as a unified view of every client request/table booking.
- **Production assurance missing:** database integration, live provider access, end-to-end browser behavior, resilience and performance need separate evidence. No SLA, full WCAG compliance or comprehensive security claim is justified.
- **Display prose is not functionality:** stale “blueprint” copy and presentation-only service content remain in client source. Final requirements will distinguish reachable routes from unused/demo components.

See the [feature inventory](02-Feature-Inventory.md) and [approval plan](03-Documentation-Plan.md). No fixes are performed in this documentation-only task.
