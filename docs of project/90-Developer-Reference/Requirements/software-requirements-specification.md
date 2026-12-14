# Software requirements specification

## Scope and system boundary

This SRS describes the current source, with future proposals separated below. The three browser panels use shared Node handlers, MongoDB persistence and optional external identity/media/map services. Actors and permissions are in [D03](../../05-Diagrams/D03-actors-and-use-cases.md); deployment is in [D15](../../05-Diagrams/D15-build-and-deployment-architecture.md).

Assumptions: a supported browser, configured database for persisted workflows, transaction-capable MongoDB for transaction paths, and configured external services where used. These are operating prerequisites, not evidence that a particular deployment meets them. Public read access does not confer management permission. Date/time rules are domain-specific; booking windows use Bangladesh time while photo year validation uses UTC.

Each current requirement below records observable behavior, acceptance boundary and evidence link. The [traceability matrix](requirements-traceability-matrix.md) carries code, diagram, validation and named tests. Quality requirements are in [NFR evidence](nonfunctional-requirements-and-evidence.md).

## FR-01

**Visitor homepage and service navigation.** Provide public navigation to supported island services and information, with a usable static hero when video motion is unavailable.

**Implementation:** Implemented. **Actors:** Anonymous visitors and signed-in users.

**Acceptance:** A service/page is selected without creating a booking or changing server data.

**Boundary:** Service links, responsive cards and Cloudinary cinemagraph with static/reduced-motion fallback. Browser layout and playback need manual evidence.

**Details:** [F-01 — Visitor homepage and service navigation](../../03-Feature-Guides/01-visitor-homepage.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-01); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-01).

## FR-02

**Password accounts and panel sessions.** Authenticate eligible accounts using panel-scoped opaque sessions and deny unauthorized or expired-session access.

**Implementation:** Implemented. **Actors:** Customer, vendor, super_admin and unauthenticated registrants.

**Acceptance:** Login returns a public user plus cookie; logout revokes that panel session. Registration creates an account but does not itself sign in.

**Boundary:** Customer/vendor registration, role-scoped login/logout, password hashing, cookies, revocation and separate account storage. MongoDB integration NOT RUN.

**Details:** [F-02 — Password accounts and panel sessions](../../03-Feature-Guides/02-accounts-and-sessions.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-02); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-02).

## FR-03

**Google client sign-in and explicit linking.** Offer optional Google client sign-in with nonce verification and explicit authenticated linking to an existing client account.

**Implementation:** Implemented; configuration-dependent. **Actors:** Customer and new client; staff panels are rejected.

**Acceptance:** A valid new/existing Google identity resolves to a client; sign-in issues a DweepOne session. Linking records an association without silently merging unrelated accounts.

**Boundary:** Client-only verified ID-token flow, one-use nonce and explicit existing-account linking. Pure/mock checks pass; live flow and database integration NOT RUN.

**Details:** [F-03 — Google client sign-in and explicit linking](../../03-Feature-Guides/03-google-sign-in.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-03); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-03).

## FR-04

**Customer, vendor and administrator profiles.** Provide role-specific profile display/editing and validated profile photos without allowing profile payloads to change permissions or credentials.

**Implementation:** Implemented. **Actors:** Customer, vendor and super admin editing their own supported profile fields.

**Acceptance:** Allowed display fields or photo metadata are saved for the same account. Role, access and password are not editable through profile payloads.

**Boundary:** Role-specific editable profile fields and photo UI; vendor profile defaults feed applications. Live account edits NOT RUN.

**Details:** [F-04 — Customer, vendor and administrator profiles](../../03-Feature-Guides/04-profiles.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-04); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-04).

## FR-05

**Vendor applications and business moderation.** Accept owned service applications and support guarded administrative review, correction, resubmission and suspension.

**Implementation:** Implemented. **Actors:** Vendor applicants; super admin owner/reviewer.

**Acceptance:** The business enters the selected valid state, with review feedback/history where applicable and an incremented revision.

**Boundary:** Applications, correction feedback, resubmission, approval/rejection/suspension, ownership and revision checks. Full cross-panel DB flows NOT RUN.

**Details:** [F-05 — Vendor applications and business moderation](../../03-Feature-Guides/05-business-review.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-05); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-05).

## FR-06

**Public service catalogs and contact discovery.** Expose approved service listings in five public catalog families with supported contact, photo and map actions.

**Implementation:** Implemented for five catalog families; some presentation-only content remains. **Actors:** Anonymous visitor, customer and listing-owning vendor.

**Acceptance:** The visitor sees matching listings and may start a separate authenticated request workflow.

**Boundary:** Approved stays, food, rides, sea and SeaRoute listings, galleries and supported location/contact actions. Live listing counts/contact currency not inspected.

**Details:** [F-06 — Public service catalogs and contact discovery](../../03-Feature-Guides/06-service-catalogs.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-06); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-06).

## FR-07

**Vendor inventory, pricing and operational bookings.** Manage typed inventory, date-sensitive prices and capacity-checked vendor-entered reservations.

**Implementation:** Implemented. **Actors:** Vendor operating an owned business; administrators reviewing operational booking history.

**Acceptance:** Inventory/date changes preserve checked commitments, or a confirmed operational booking stores its calculated total and occupied days.

**Boundary:** Room/menu/seating/service inventory, weekday/weekend/date prices, capacity and vendor-entered confirmed reservations. Uses bookings, not the client request collection; DB integration NOT RUN.

**Details:** [F-07 — Vendor inventory, pricing and operational bookings](../../03-Feature-Guides/07-vendor-inventory-bookings.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-07); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-07).

## FR-08

**Client service requests and owner decisions.** Create idempotent service requests and allow only authorized participants to view and transition them.

**Implementation:** Implemented. **Actors:** Authenticated customer and the actual listing owner.

**Acceptance:** A pending request or authorized status transition is saved with appropriate inbox unread/read state.

**Boundary:** Stays, food orders/seating inquiries, rides and sea requests; pending/confirmed/declined/cancelled states, scoped inbox and read indicators. Owner manually checks availability; this is not online payment or automatic inventory allocation.

**Details:** [F-08 — Client service requests and owner decisions](../../03-Feature-Guides/08-client-service-requests.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-08); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-08).

## FR-09

**Restaurant table requests and availability.** Provide table availability and pending table requests with atomic owner confirmation and conflict checks.

**Implementation:** Implemented. **Actors:** Customer and vendor with an approved restaurant.

**Acceptance:** A pending request is created; owner confirmation succeeds only when selected tables remain available, otherwise a conflict is returned.

**Boundary:** Owner-level table pool, labeled table selection, Dhaka-time rules, confirmation recheck and cancellations. Pending requests do not hold confirmed capacity; database concurrency test NOT RUN.

**Details:** [F-09 — Restaurant table requests and availability](../../03-Feature-Guides/09-restaurant-tables.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-09); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-09).

## FR-10

**Admin directories, team permissions and audit.** Provide access-specific administrative views, teammate creation and account status management with selected audit records.

**Implementation:** Implemented. **Actors:** Super admin owner, reviewer, support and collector access levels.

**Acceptance:** Authorized records are listed or administrative state changes persist; protected writes produce audit entries where implemented.

**Boundary:** Access-specific directories, reviewer/support/collector teammates, account enable/disable and selected audit writes. Admin reservation directory is not a unified view of all three booking models.

**Details:** [F-10 — Admin directories, team permissions and audit](../../03-Feature-Guides/10-admin-governance.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-10); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-10).

## FR-11

**Island Explorer and location discovery.** Provide an interactive island map with labeled data sources, searchable locations and recoverable provider failures.

**Implementation:** Implemented; geography/provider verification limited. **Actors:** Anonymous visitors and all signed-in roles.

**Acceptance:** The user can inspect supported layers and location details with their source/verification status visible.

**Boundary:** Space-to-island arrival, map layers, markers, search/filtering, details and provider fallbacks. Static/mock tests pass; field accuracy and real-device rendering NOT RUN.

**Details:** [F-11 — Island Explorer and location discovery](../../03-Feature-Guides/11-island-explorer.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-11); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-11).

## FR-12

**Building layers and optional photorealistic views.** Visualize building context with explicit height provenance and safe switching/cleanup of optional providers.

**Implementation:** Partially implemented relative to a verified 3D reconstruction. **Actors:** Visitors choosing building/provider layers; maintainers configuring reviewed model assets.

**Acceptance:** An enabled layer is visible or a fallback is retained; unloading does not leave duplicate/stale primitives.

**Boundary:** Local estimated-height footprints and optional provider/model loaders exist. No claim of surveyed heights, approved landmark coverage or verified photorealistic availability.

**Details:** [F-12 — Building layers and optional photorealistic views](../../03-Feature-Guides/12-building-visualization.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-12); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-12).

## FR-13

**OSM import, place submissions and geography review.** Import or submit places as unverified records, require review before public verification and preserve provenance/ownership.

**Implementation:** Implemented workflow; live approved dataset unverified. **Actors:** Vendor owners; super admin owner/reviewer; public map readers; import operator.

**Acceptance:** A draft/pending/approved record is saved according to the action; only verified approved places with eligible linked businesses enter the public projection.

**Boundary:** Import drafts, duplicate checks/claims, owner submissions, reviewer verification and safe public projection. Source OSM records are not automatically endorsed businesses.

**Details:** [F-13 — OSM import, place submissions and geography review](../../03-Feature-Guides/13-reviewed-places.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-13); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-13).

## FR-14

**PlasticLoop intake, assignment and public waste map.** Accept waste reports, restrict precise information and publish only eligible generalized groups after owner review.

**Implementation:** Partially implemented end-to-end. **Actors:** Anonymous reporter; super admin owner; assigned collector; public map reader.

**Acceptance:** A pending private report exists; assignment grants scoped collector access, and approved eligible groups may appear publicly.

**Boundary:** Public contact/location submission, owner approval/collector assignment and generalized groups exist. Collector completion evidence, rewards and operational fulfillment are not demonstrated.

**Details:** [F-14 — PlasticLoop intake, assignment and public waste map](../../03-Feature-Guides/14-plasticloop.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-14); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-14).

## FR-15

**SOS directory and offline reuse.** Display dated SOS directory information and reuse previously validated cached data when network access fails.

**Implementation:** Implemented directory/cache; not dispatch. **Actors:** Public visitors needing contact information; data maintainers.

**Acceptance:** User receives available contacts/facilities with verification/cache context or a clear unavailable state.

**Boundary:** Dated contact metadata and reviewed facilities with cache fallback. Current contact verification, actual device offline reload and emergency response are unverified.

**Details:** [F-15 — SOS directory and offline reuse](../../03-Feature-Guides/15-island-sos.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-15); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-15).

## FR-16

**Saint Martin Through the Years photo publishing.** Let owners upload historical photos as drafts and publish a chronological public carousel with controllable automatic rotation.

**Implementation:** Implemented. **Actors:** Super admin owner; anonymous and signed-in visitors.

**Acceptance:** Draft remains excluded from public selection until published; public slides are ordered by year/slot and rotate when eligible.

**Boundary:** Owner upload/draft/edit/publish/unpublish/delete, up to 30 chronological photos and six-second public carousel. Live upload, actual archive contents and browser rotation NOT RUN.

**Details:** [F-16 — Saint Martin Through the Years photo publishing](../../03-Feature-Guides/16-historical-photo-carousel.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-16); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-16).

## FR-17

**Public Travel Notice board.** Publish sourced travel notices for anonymous public viewing, with safe editing and explicit draft/public states.

**Implementation:** Implemented. **Actors:** Super admin owner; every visitor.

**Acceptance:** A validated draft or revision-guarded update is saved; only published nondeleted notices appear publicly.

**Boundary:** Owner publication with source/priority, optimistic revisions and anonymous public viewing. Mocked lifecycle/public-route tests pass; live publishing NOT RUN.

**Details:** [F-17 — Public Travel Notice board](../../03-Feature-Guides/17-travel-notices.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-17); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-17).

## FR-18

**SeaRoute QR arrival count and visitor display.** Count eligible incoming submissions within the daily reporting window and display saved totals without representing them as verified tickets.

**Implementation:** Implemented counter; partially implements a trusted passenger workflow. **Actors:** Anonymous scanner/visitor; system maintainer.

**Acceptance:** Incoming accepted submission increments the date count, or ignored/duplicate/outside-hours response returns the current total.

**Boundary:** Incoming scans, optional ID deduplication and 06:00–18:00 window with next-morning rollover. No operator/ticket authentication; not verified unique arrivals, return tracking or ticket issuance.

**Details:** [F-18 — SeaRoute QR arrival count and visitor display](../../03-Feature-Guides/18-arrival-counter.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-18); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-18).

## FR-19

**Reviewed historical map comparison.** Enable historical map comparison only when a minimum reviewed, aligned source dataset passes validation.

**Implementation:** Partially implemented; required data absent. **Actors:** Public Explorer visitor; maintainers of reviewed historical datasets.

**Acceptance:** A ready comparison is returned for valid data, or an honest pending/invalid state prevents unsupported comparison.

**Boundary:** Viewer and provenance/alignment checks exist; checked-in snapshots array is empty. Requires three reviewed aligned snapshots. Distinct from the homepage photo carousel; shoreline analytics not demonstrated.

**Details:** [F-19 — Reviewed historical map comparison](../../03-Feature-Guides/19-historical-map-comparison.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-19); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-19).

## FR-20

**Cloudinary media and image-registry maintenance.** Store validated media through configured Cloudinary integration and support bounded image-registry maintenance without exposing credentials.

**Implementation:** Implemented; live provider verification pending. **Actors:** Authenticated profile/listing/content owners; separate image-maintenance token holder.

**Acceptance:** Uploaded asset metadata is associated with its target, or registry metadata/archive state is changed under its own contract.

**Boundary:** Bounded image uploads, role/entity folders, public metadata reads and separate token-protected registry writes. CDN assets are not necessarily access-controlled drafts; audit performed no uploads or migrations.

**Details:** [F-20 — Cloudinary media and image-registry maintenance](../../03-Feature-Guides/20-media-storage.md); [validation](../../04-Validation-and-Security/input-validation-catalog.md#vr-20); [manual acceptance](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-20).

## FR-21

**Planned — Trusted arrival reporting.** Require an authorized reporting identity and atomic deduplication/count update before describing incoming counts as trusted operational figures.

Related current requirements: FR-18. No implementation or passing acceptance result is claimed. See [proposed issues](../Project-Management/proposed-issue-backlog.md).

## FR-22

**Planned — Waste collection completion.** Define collector completion evidence, owner review, status transitions and privacy rules before adding fulfillment claims.

Related current requirements: FR-14. No implementation or passing acceptance result is claimed. See [proposed issues](../Project-Management/proposed-issue-backlog.md).

## FR-23

**Planned — Reviewed historical map dataset.** Supply at least three licensed, reviewed and aligned imagery snapshots satisfying the existing manifest contract.

Related current requirements: FR-19. No implementation or passing acceptance result is claimed. See [proposed issues](../Project-Management/proposed-issue-backlog.md).

## FR-24

**Planned — Reservation directory completeness.** Define an admin view that clearly identifies all three reservation models without merging incompatible capacity or status rules.

Related current requirements: FR-07, FR-08, FR-09. No implementation or passing acceptance result is claimed. See [proposed issues](../Project-Management/proposed-issue-backlog.md).
