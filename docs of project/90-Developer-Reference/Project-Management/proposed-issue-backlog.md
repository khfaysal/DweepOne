# Proposed GitHub issue backlog

These 11 drafts are local only. Engineering owners are **Unassigned**; Codex prepared the documentation. No issue number below is a remote GitHub issue. Priorities are recommendations, and implementation scope requires a later task.

## ISS-01 — Review and accept the documentation pack

**Priority:** P2. **Status:** In Review. **Type:** Documentation. **Owner:** Unassigned.

**Description:** The approved source-based report is generated; a human review should confirm terminology, academic presentation and evidence boundaries before integration.

**Requirements:** FR-01–FR-20; NFR-01–NFR-10.

**Acceptance criteria:**

- [ ] All 20 feature chapters and 17 A–I diagrams are accessible from the root index.
- [ ] Requirements link to code, validation and named evidence; no unexecuted checks are labeled PASS.
- [ ] Only docs of project is changed; reviewer accepts the source snapshot and known limits.

**Related source files:**

- [src/client/src/main.jsx](../../../src/client/src/main.jsx)
- [src/client/src/HeroScene.jsx](../../../src/client/src/HeroScene.jsx)
- [src/client/src/service-dock.css](../../../src/client/src/service-dock.css)
- [src/super-admin/SuperAdminPanel.jsx](../../../src/super-admin/SuperAdminPanel.jsx)
- [src/server/routes/admin.js](../../../src/server/routes/admin.js)
- [src/server/platform.js](../../../src/server/platform.js)
- [src/client/src/PlasticLoopHistory.jsx](../../../src/client/src/PlasticLoopHistory.jsx)
- [src/super-admin/PlasticLoopHistory.jsx](../../../src/super-admin/PlasticLoopHistory.jsx)
- [src/server/plasticloop-history.js](../../../src/server/plasticloop-history.js)
- [src/server/routes/admin-plasticloop-history.js](../../../src/server/routes/admin-plasticloop-history.js)
- [src/shared/island-history.js](../../../src/shared/island-history.js)
- [src/client/src/TravelNotices.jsx](../../../src/client/src/TravelNotices.jsx)
- [src/super-admin/TravelNotices.jsx](../../../src/super-admin/TravelNotices.jsx)
- [src/server/travel-notices.js](../../../src/server/travel-notices.js)
- [src/server/routes/admin-travel-notices.js](../../../src/server/routes/admin-travel-notices.js)

**Related diagrams:** [D01 — System architecture](../../05-Diagrams/D01-system-architecture.md), [D04 — Identity and commerce logical ERD](../../05-Diagrams/D04-identity-and-commerce-erd.md), [D14 — Photo and travel-notice publication](../../05-Diagrams/D14-content-publication-sequence.md), [D15 — Local development and built deployment](../../05-Diagrams/D15-build-and-deployment-architecture.md).

**Testing checklist:**

- [ ] Run the documentation validator and Mermaid parser.
- [ ] Walk the teacher guide and inspect at least one full requirement-to-test chain.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-02 — Execute the five skipped MongoDB integration cases safely

**Priority:** P1. **Status:** To Do. **Type:** Verification. **Owner:** Unassigned.

**Description:** The audit intentionally ran without a test database. Transactional account, dashboard, Google, request and table integration evidence is missing.

**Requirements:** FR-02, FR-03, FR-05, FR-08, FR-09.

**Acceptance criteria:**

- [ ] Use an isolated disposable transaction-capable MongoDB target and document setup/cleanup.
- [ ] Execute all five currently skipped cases; record exact command, snapshot and outcomes.
- [ ] Investigate any failures without changing production records or concealing skips.

**Related source files:**

- [src/shared/panels/Account.jsx](../../../src/shared/panels/Account.jsx)
- [src/server/auth.js](../../../src/server/auth.js)
- [src/server/account-storage.js](../../../src/server/account-storage.js)
- [src/server/routes/auth.js](../../../src/server/routes/auth.js)
- [src/shared/panels/GoogleSignIn.jsx](../../../src/shared/panels/GoogleSignIn.jsx)
- [src/server/google-auth.js](../../../src/server/google-auth.js)
- [src/vendor/VendorPanel.jsx](../../../src/vendor/VendorPanel.jsx)
- [src/server/routes/businesses.js](../../../src/server/routes/businesses.js)
- [src/server/routes/admin.js](../../../src/server/routes/admin.js)
- [src/super-admin/SuperAdminPanel.jsx](../../../src/super-admin/SuperAdminPanel.jsx)
- [src/client/src/ServiceBooking.jsx](../../../src/client/src/ServiceBooking.jsx)
- [src/shared/ServiceRequestInbox.jsx](../../../src/shared/ServiceRequestInbox.jsx)
- [src/server/service-requests.js](../../../src/server/service-requests.js)
- [src/server/routes/service-requests.js](../../../src/server/routes/service-requests.js)
- [src/client/src/RestaurantReservations.jsx](../../../src/client/src/RestaurantReservations.jsx)
- [src/vendor/TableReservations.jsx](../../../src/vendor/TableReservations.jsx)
- [src/server/table-reservations.js](../../../src/server/table-reservations.js)
- [src/server/routes/table-reservations.js](../../../src/server/routes/table-reservations.js)

**Related diagrams:** [D04 — Identity and commerce logical ERD](../../05-Diagrams/D04-identity-and-commerce-erd.md), [D07 — Password login and session validation](../../05-Diagrams/D07-password-login-and-session-sequence.md), [D08 — Google client sign-in and explicit linking](../../05-Diagrams/D08-google-login-and-linking-sequence.md), [D11 — Restaurant table request and confirmation](../../05-Diagrams/D11-table-reservation-sequence.md).

**Testing checklist:**

- [ ] Review integration setup and cleanup code before setting TEST_MONGO_URI.
- [ ] Retain raw runner output and verify concurrent confirmation/ownership assertions.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-03 — Verify browser, keyboard, reduced-motion and offline behavior

**Priority:** P1. **Status:** To Do. **Type:** Verification. **Owner:** Unassigned.

**Description:** Build and data tests do not establish usable layouts, accessible navigation, motion preferences or reliable offline cache behavior.

**Requirements:** NFR-06, NFR-07; FR-01, FR-11, FR-15, FR-16, FR-17.

**Acceptance criteria:**

- [ ] Record narrow/wide viewport checks on supported browsers and explicit devices.
- [ ] Verify visible focus, labels, keyboard operation, media fallback and reduced motion.
- [ ] Exercise previously populated SOS cache offline without dialing emergency numbers.
- [ ] Agree performance budgets before reporting measured compliance.

**Related source files:**

- [src/client/src/main.jsx](../../../src/client/src/main.jsx)
- [src/client/src/HeroScene.jsx](../../../src/client/src/HeroScene.jsx)
- [src/client/src/service-dock.css](../../../src/client/src/service-dock.css)
- [src/client/src/explorer/CesiumViewer.jsx](../../../src/client/src/explorer/CesiumViewer.jsx)
- [src/client/src/explorer/LocationExplorer.jsx](../../../src/client/src/explorer/LocationExplorer.jsx)
- [src/client/src/explorer/locationData.js](../../../src/client/src/explorer/locationData.js)
- [src/client/src/explorer/locationMarkers.js](../../../src/client/src/explorer/locationMarkers.js)
- [src/client/src/sos/SOSDirectory.jsx](../../../src/client/src/sos/SOSDirectory.jsx)
- [src/client/src/sos/sosData.js](../../../src/client/src/sos/sosData.js)
- [src/client/public/sos/directory.json](../../../src/client/public/sos/directory.json)
- [src/client/public/sos-offline-sw.js](../../../src/client/public/sos-offline-sw.js)
- [src/client/src/PlasticLoopHistory.jsx](../../../src/client/src/PlasticLoopHistory.jsx)
- [src/super-admin/PlasticLoopHistory.jsx](../../../src/super-admin/PlasticLoopHistory.jsx)
- [src/server/plasticloop-history.js](../../../src/server/plasticloop-history.js)
- [src/server/routes/admin-plasticloop-history.js](../../../src/server/routes/admin-plasticloop-history.js)
- [src/shared/island-history.js](../../../src/shared/island-history.js)
- [src/client/src/TravelNotices.jsx](../../../src/client/src/TravelNotices.jsx)
- [src/super-admin/TravelNotices.jsx](../../../src/super-admin/TravelNotices.jsx)
- [src/server/travel-notices.js](../../../src/server/travel-notices.js)
- [src/server/routes/admin-travel-notices.js](../../../src/server/routes/admin-travel-notices.js)

**Related diagrams:** [D02 — Frontend component architecture](../../05-Diagrams/D02-frontend-components.md), [D16 — Explorer providers, data and fallback](../../05-Diagrams/D16-map-provider-and-data-fallback-flow.md).

**Testing checklist:**

- [ ] Run corresponding MAN cases and save sanitized browser evidence.
- [ ] Record loading/empty/error states and blocked-provider behavior.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-04 — Verify Google, Cloudinary and map deployment integrations

**Priority:** P1. **Status:** To Do. **Type:** Verification. **Owner:** Unassigned.

**Description:** Optional provider code exists but this pack does not prove configured production origins, live uploads, cleanup or island tile coverage.

**Requirements:** FR-03, FR-12, FR-16, FR-20.

**Acceptance criteria:**

- [ ] Use a controlled test deployment and disposable accounts/assets.
- [ ] Verify client-only Google sign-in/linking and mismatched/expired challenge rejection.
- [ ] Publish/unpublish a licensed test photo, confirm anonymous delivery and test replacement cleanup.
- [ ] Record actual map coverage and attribution; retain local fallback when unavailable.

**Related source files:**

- [src/shared/panels/GoogleSignIn.jsx](../../../src/shared/panels/GoogleSignIn.jsx)
- [src/server/google-auth.js](../../../src/server/google-auth.js)
- [src/client/src/explorer/BuildingVisualization.jsx](../../../src/client/src/explorer/BuildingVisualization.jsx)
- [src/client/src/explorer/buildingLayers.js](../../../src/client/src/explorer/buildingLayers.js)
- [src/client/src/explorer/photorealisticMode.js](../../../src/client/src/explorer/photorealisticMode.js)
- [src/client/src/explorer/landmarkModels.js](../../../src/client/src/explorer/landmarkModels.js)
- [src/client/src/PlasticLoopHistory.jsx](../../../src/client/src/PlasticLoopHistory.jsx)
- [src/super-admin/PlasticLoopHistory.jsx](../../../src/super-admin/PlasticLoopHistory.jsx)
- [src/server/plasticloop-history.js](../../../src/server/plasticloop-history.js)
- [src/server/routes/admin-plasticloop-history.js](../../../src/server/routes/admin-plasticloop-history.js)
- [src/shared/island-history.js](../../../src/shared/island-history.js)
- [src/server/images.js](../../../src/server/images.js)
- [src/server/routes/images.js](../../../src/server/routes/images.js)
- [src/server/media-folders.js](../../../src/server/media-folders.js)
- [scripts/migrate-images.js](../../../scripts/migrate-images.js)
- [scripts/upload-hero-video.mjs](../../../scripts/upload-hero-video.mjs)

**Related diagrams:** [D01 — System architecture](../../05-Diagrams/D01-system-architecture.md), [D08 — Google client sign-in and explicit linking](../../05-Diagrams/D08-google-login-and-linking-sequence.md), [D14 — Photo and travel-notice publication](../../05-Diagrams/D14-content-publication-sequence.md), [D16 — Explorer providers, data and fallback](../../05-Diagrams/D16-map-provider-and-data-fallback-flow.md).

**Testing checklist:**

- [ ] Run MAN-03, MAN-12, MAN-16 and MAN-20.
- [ ] Never log tokens, secrets or real customer records.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-05 — Add trusted arrival reporting and atomic count updates

**Priority:** P1. **Status:** Backlog. **Type:** Enhancement. **Owner:** Unassigned.

**Description:** Current POST accepts unauthenticated reporting and stores optional scan deduplication separately from the counter increment. It cannot establish verified passenger totals.

**Requirements:** FR-18, proposed FR-21.

**Acceptance criteria:**

- [ ] Agree an operator/integration authentication model and abuse limits.
- [ ] Require stable event identifiers and atomically apply deduplication plus increments.
- [ ] Preserve documented 06:00/18:00 reporting boundaries and ignored outgoing behavior.
- [ ] Label UI counts according to actual trust guarantees.

**Related source files:**

- [src/client/src/SeaRoutePage.jsx](../../../src/client/src/SeaRoutePage.jsx)
- [src/client/src/VisitorCount.jsx](../../../src/client/src/VisitorCount.jsx)
- [src/shared/qr.js](../../../src/shared/qr.js)
- [src/server/sea-route-visitors.js](../../../src/server/sea-route-visitors.js)
- [src/server/routes/sea-route-visitors.js](../../../src/server/routes/sea-route-visitors.js)

**Related diagrams:** [D17 — Daily arrival reporting window](../../05-Diagrams/D17-arrival-reporting-state-machine.md).

**Testing checklist:**

- [ ] Add unauthorized/replayed-event and partial-failure cases.
- [ ] Run concurrent DB integration and boundary-time tests.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-06 — Source reviewed aligned historical-map imagery

**Priority:** P2. **Status:** Backlog. **Type:** Data. **Owner:** Unassigned.

**Description:** The GIS comparison contract exists, but its snapshot manifest is empty. Arbitrary carousel photographs cannot substitute for georeferenced imagery.

**Requirements:** FR-19, proposed FR-23.

**Acceptance criteria:**

- [ ] Obtain at least three distinct licensed dated snapshots with source and limitations metadata.
- [ ] Review alignment, identical bounds/dimensions, EPSG:4326 and approved state.
- [ ] Document resolution differences and avoid unsupported quantitative change claims.

**Related source files:**

- [src/client/src/explorer/HistoricalComparison.jsx](../../../src/client/src/explorer/HistoricalComparison.jsx)
- [src/client/src/explorer/historicalData.js](../../../src/client/src/explorer/historicalData.js)
- [src/client/public/history/manifest.json](../../../src/client/public/history/manifest.json)

**Related diagrams:** [D16 — Explorer providers, data and fallback](../../05-Diagrams/D16-map-provider-and-data-fallback-flow.md).

**Testing checklist:**

- [ ] Run historical-imagery contract tests on the proposed manifest.
- [ ] Execute MAN-19 after the data prerequisite is satisfied.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-07 — Specify and implement waste collection completion evidence

**Priority:** P2. **Status:** Backlog. **Type:** Enhancement. **Owner:** Unassigned.

**Description:** Reporting, review and assignment exist; collector completion and proof/reward processing do not. Define the intended workflow before adding public completion claims.

**Requirements:** FR-14, proposed FR-22.

**Acceptance criteria:**

- [ ] Agree status transitions, eligible actors, proof fields and retention.
- [ ] Restrict completion to assigned eligible collectors and define owner review.
- [ ] Preserve contact privacy, public consent and aggregate thresholds.

**Related source files:**

- [src/client/src/WasteReportForm.jsx](../../../src/client/src/WasteReportForm.jsx)
- [src/super-admin/WasteReports.jsx](../../../src/super-admin/WasteReports.jsx)
- [src/client/src/explorer/WasteMapLayer.jsx](../../../src/client/src/explorer/WasteMapLayer.jsx)
- [src/server/wasteMap.js](../../../src/server/wasteMap.js)
- [src/server/routes/admin-waste-map.js](../../../src/server/routes/admin-waste-map.js)

**Related diagrams:** [D13 — Waste reporting, assignment and public privacy](../../05-Diagrams/D13-waste-privacy-and-assignment-flow.md).

**Testing checklist:**

- [ ] Add wrong-collector, invalid-state and proof-validation cases.
- [ ] Verify public projections never expose private contact or precise location.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-08 — Review island geography and provider/building provenance

**Priority:** P2. **Status:** Backlog. **Type:** Data. **Owner:** Unassigned.

**Description:** Imported OSM points and fallback building footprints are not field verification. Optional photorealistic tiles may not cover the island.

**Requirements:** FR-11, FR-12, FR-13; NFR-10.

**Acceptance criteria:**

- [ ] Review relevant place sources, duplicate/claim decisions and position accuracy.
- [ ] Document fallback building heights as illustrative and retain visible provenance.
- [ ] Record provider coverage rather than assuming configured tiles exist.

**Related source files:**

- [src/client/src/explorer/CesiumViewer.jsx](../../../src/client/src/explorer/CesiumViewer.jsx)
- [src/client/src/explorer/LocationExplorer.jsx](../../../src/client/src/explorer/LocationExplorer.jsx)
- [src/client/src/explorer/locationData.js](../../../src/client/src/explorer/locationData.js)
- [src/client/src/explorer/locationMarkers.js](../../../src/client/src/explorer/locationMarkers.js)
- [src/client/src/explorer/BuildingVisualization.jsx](../../../src/client/src/explorer/BuildingVisualization.jsx)
- [src/client/src/explorer/buildingLayers.js](../../../src/client/src/explorer/buildingLayers.js)
- [src/client/src/explorer/photorealisticMode.js](../../../src/client/src/explorer/photorealisticMode.js)
- [src/client/src/explorer/landmarkModels.js](../../../src/client/src/explorer/landmarkModels.js)
- [src/server/places.js](../../../src/server/places.js)
- [src/server/poiImport.js](../../../src/server/poiImport.js)
- [src/server/routes/vendor-places.js](../../../src/server/routes/vendor-places.js)
- [src/server/routes/admin-places.js](../../../src/server/routes/admin-places.js)
- [scripts/import-island-pois.mjs](../../../scripts/import-island-pois.mjs)
- [src/vendor/Places.jsx](../../../src/vendor/Places.jsx)
- [src/super-admin/Places.jsx](../../../src/super-admin/Places.jsx)

**Related diagrams:** [D12 — Place import, ownership and review](../../05-Diagrams/D12-place-import-and-review-activity.md), [D16 — Explorer providers, data and fallback](../../05-Diagrams/D16-map-provider-and-data-fallback-flow.md).

**Testing checklist:**

- [ ] Run POI/building/provider contract checks.
- [ ] Execute MAN-11 through MAN-13 with recorded source review.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-09 — Define complete administrative reservation visibility

**Priority:** P2. **Status:** Backlog. **Type:** Enhancement. **Owner:** Unassigned.

**Description:** The current admin reservations directory reads operational bookings only. Support staff can incorrectly assume it includes client requests and table reservations.

**Requirements:** FR-07, FR-08, FR-09, FR-10; proposed FR-24.

**Acceptance criteria:**

- [ ] Label each reservation model distinctly and define permitted support fields.
- [ ] Add scoped views or a typed aggregate without conflating status/capacity rules.
- [ ] Keep guest data restricted and preserve existing vendor/customer workflows.

**Related source files:**

- [src/vendor/Inventory.jsx](../../../src/vendor/Inventory.jsx)
- [src/vendor/Reservations.jsx](../../../src/vendor/Reservations.jsx)
- [src/server/platform.js](../../../src/server/platform.js)
- [src/server/routes/vendor.js](../../../src/server/routes/vendor.js)
- [src/client/src/ServiceBooking.jsx](../../../src/client/src/ServiceBooking.jsx)
- [src/shared/ServiceRequestInbox.jsx](../../../src/shared/ServiceRequestInbox.jsx)
- [src/server/service-requests.js](../../../src/server/service-requests.js)
- [src/server/routes/service-requests.js](../../../src/server/routes/service-requests.js)
- [src/client/src/RestaurantReservations.jsx](../../../src/client/src/RestaurantReservations.jsx)
- [src/vendor/TableReservations.jsx](../../../src/vendor/TableReservations.jsx)
- [src/server/table-reservations.js](../../../src/server/table-reservations.js)
- [src/server/routes/table-reservations.js](../../../src/server/routes/table-reservations.js)
- [src/super-admin/SuperAdminPanel.jsx](../../../src/super-admin/SuperAdminPanel.jsx)
- [src/server/routes/admin.js](../../../src/server/routes/admin.js)

**Related diagrams:** [D04 — Identity and commerce logical ERD](../../05-Diagrams/D04-identity-and-commerce-erd.md), [D10 — Client service request activity](../../05-Diagrams/D10-service-request-activity.md), [D11 — Restaurant table request and confirmation](../../05-Diagrams/D11-table-reservation-sequence.md).

**Testing checklist:**

- [ ] Test model-specific records, permissions, pagination and status filtering.
- [ ] Verify totals and pending states are not presented as confirmed inventory allocations.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-10 — Define retention, backup and media cleanup policy

**Priority:** P2. **Status:** Backlog. **Type:** Enhancement. **Owner:** Unassigned.

**Description:** Several private-data collections have no declared retention schedule; CDN/database writes and archival have different lifecycle guarantees.

**Requirements:** NFR-05, NFR-08; FR-14, FR-16, FR-18, FR-20.

**Acceptance criteria:**

- [ ] Agree retention for contacts, scans, audit and request records.
- [ ] Define backup/restore objectives and exercise an isolated restore.
- [ ] Specify draft-media confidentiality and retry/orphan cleanup rules without implying archive destroys assets.

**Related source files:**

- [src/client/src/WasteReportForm.jsx](../../../src/client/src/WasteReportForm.jsx)
- [src/super-admin/WasteReports.jsx](../../../src/super-admin/WasteReports.jsx)
- [src/client/src/explorer/WasteMapLayer.jsx](../../../src/client/src/explorer/WasteMapLayer.jsx)
- [src/server/wasteMap.js](../../../src/server/wasteMap.js)
- [src/server/routes/admin-waste-map.js](../../../src/server/routes/admin-waste-map.js)
- [src/client/src/PlasticLoopHistory.jsx](../../../src/client/src/PlasticLoopHistory.jsx)
- [src/super-admin/PlasticLoopHistory.jsx](../../../src/super-admin/PlasticLoopHistory.jsx)
- [src/server/plasticloop-history.js](../../../src/server/plasticloop-history.js)
- [src/server/routes/admin-plasticloop-history.js](../../../src/server/routes/admin-plasticloop-history.js)
- [src/shared/island-history.js](../../../src/shared/island-history.js)
- [src/client/src/SeaRoutePage.jsx](../../../src/client/src/SeaRoutePage.jsx)
- [src/client/src/VisitorCount.jsx](../../../src/client/src/VisitorCount.jsx)
- [src/shared/qr.js](../../../src/shared/qr.js)
- [src/server/sea-route-visitors.js](../../../src/server/sea-route-visitors.js)
- [src/server/routes/sea-route-visitors.js](../../../src/server/routes/sea-route-visitors.js)
- [src/server/images.js](../../../src/server/images.js)
- [src/server/routes/images.js](../../../src/server/routes/images.js)
- [src/server/media-folders.js](../../../src/server/media-folders.js)
- [scripts/migrate-images.js](../../../scripts/migrate-images.js)
- [scripts/upload-hero-video.mjs](../../../scripts/upload-hero-video.mjs)

**Related diagrams:** [D05 — Geography, content and media logical ERD](../../05-Diagrams/D05-geography-content-and-media-erd.md), [D06 — Logical data flow and trust boundaries](../../05-Diagrams/D06-data-flow-and-trust-boundaries.md), [D14 — Photo and travel-notice publication](../../05-Diagrams/D14-content-publication-sequence.md).

**Testing checklist:**

- [ ] Test selected lifecycle transitions and asset cleanup failures.
- [ ] Review policy against actual source behavior and keep secrets out of evidence.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.

## ISS-11 — Reconcile legacy documentation after this pack is accepted

**Priority:** P3. **Status:** Backlog. **Type:** Documentation. **Owner:** Unassigned.

**Description:** Older documentation may describe earlier booking or history behavior. This task intentionally preserves those files under the strict folder boundary.

**Requirements:** NFR-09; FR-07, FR-08, FR-09, FR-16.

**Acceptance criteria:**

- [ ] Obtain a separate scope to edit legacy docs.
- [ ] Replace stale claims with links to the accepted current model and evidence.
- [ ] Preserve coordination history and do not reinterpret old test runs.

**Related source files:**

- [src/vendor/Inventory.jsx](../../../src/vendor/Inventory.jsx)
- [src/vendor/Reservations.jsx](../../../src/vendor/Reservations.jsx)
- [src/server/platform.js](../../../src/server/platform.js)
- [src/server/routes/vendor.js](../../../src/server/routes/vendor.js)
- [src/client/src/ServiceBooking.jsx](../../../src/client/src/ServiceBooking.jsx)
- [src/shared/ServiceRequestInbox.jsx](../../../src/shared/ServiceRequestInbox.jsx)
- [src/server/service-requests.js](../../../src/server/service-requests.js)
- [src/server/routes/service-requests.js](../../../src/server/routes/service-requests.js)
- [src/client/src/RestaurantReservations.jsx](../../../src/client/src/RestaurantReservations.jsx)
- [src/vendor/TableReservations.jsx](../../../src/vendor/TableReservations.jsx)
- [src/server/table-reservations.js](../../../src/server/table-reservations.js)
- [src/server/routes/table-reservations.js](../../../src/server/routes/table-reservations.js)
- [src/client/src/PlasticLoopHistory.jsx](../../../src/client/src/PlasticLoopHistory.jsx)
- [src/super-admin/PlasticLoopHistory.jsx](../../../src/super-admin/PlasticLoopHistory.jsx)
- [src/server/plasticloop-history.js](../../../src/server/plasticloop-history.js)
- [src/server/routes/admin-plasticloop-history.js](../../../src/server/routes/admin-plasticloop-history.js)
- [src/shared/island-history.js](../../../src/shared/island-history.js)

**Related diagrams:** [D04 — Identity and commerce logical ERD](../../05-Diagrams/D04-identity-and-commerce-erd.md), [D14 — Photo and travel-notice publication](../../05-Diagrams/D14-content-publication-sequence.md).

**Testing checklist:**

- [ ] Check changed links and terminology against current source.
- [ ] Keep new documentation changes separate from functional code edits.

**Evidence baseline:** [existing test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md) and [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Acceptance checkboxes remain open until explicitly reviewed; prior unit PASS does not close this issue.
