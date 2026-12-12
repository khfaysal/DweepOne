# Integration and manual acceptance plan

All cases below are proposed, not executed. No browser interactions or live provider transactions were performed for this pack. MAN-19 is BLOCKED by the missing reviewed GIS dataset; other cases are NOT RUN and list their prerequisites. Use disposable accounts/records and owned or licensed media in an isolated environment. Never place real emergency calls as a test.

For each case capture date, commit, environment, role, sanitized input, observed result, screenshot/network evidence where useful, and cleanup. Test both success and the stated invalid/unauthorized boundary. A rejected operation should not mutate unrelated state.

## MAN-01

**Visitor homepage and service navigation — NOT RUN.**

**Requirement / actors:** FR-01; Anonymous visitors and signed-in users.

**Setup:** A supported browser loads the client build; remote media access is optional for the static fallback. Use isolated data and configured providers where applicable.

**Procedure:**

1. Open the client homepage and pass the arrival presentation.
2. Choose a service card, Explorer, bookings, PlasticLoop or Travel Notice.
3. For video motion, the component selects desktop/mobile media and handles pause, visibility and preference changes.
4. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A service/page is selected without creating a booking or changing server data.

**Expected boundary:** Video delivery errors retain the image. Autoplay rejection exposes a play control. Catalog/API errors belong to their destination components.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-01 — Visitor homepage and service navigation](../06-Feature-Documentation/01-visitor-homepage.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-02

**Password accounts and panel sessions — NOT RUN.**

**Requirement / actors:** FR-02; Customer, vendor, super_admin and unauthenticated registrants.

**Setup:** For live registration/login, MongoDB and required indexes/transaction support are available. Public registration is customer/vendor only. Use isolated data and configured providers where applicable.

**Procedure:**

1. Choose the appropriate panel and submit email/password.
2. Normalize email, enforce attempt limits, locate the account and verify scrypt hash.
3. Check panel-role compatibility; store a session-token hash and issue the cookie.
4. For protected calls, validate session expiry/account epoch and then the domain permission.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Login returns a public user plus cookie; logout revokes that panel session. Registration creates an account but does not itself sign in.

**Expected boundary:** 400 malformed input or role, 401 credentials/session, 403 wrong panel or disabled account, 409 duplicate email, 429 attempts. Unexpected failures use the shared 503 response.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-02 — Password accounts and panel sessions](../06-Feature-Documentation/02-accounts-and-sessions.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-03

**Google client sign-in and explicit linking — NOT RUN.**

**Requirement / actors:** FR-03; Customer and new client; staff panels are rejected.

**Setup:** GOOGLE_CLIENT_ID is configured; Google browser identity service and server token verification are available. Linking requires a current customer session. Use isolated data and configured providers where applicable.

**Procedure:**

1. Request a sign-in/link challenge and receive its browser-bound nonce.
2. Obtain a Google ID token containing that nonce.
3. Verify token signature/audience/issuer/expiration/email and consume the matching challenge.
4. Resolve an existing subject, explicitly link the matching client, or create a new client in a transaction.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A valid new/existing Google identity resolves to a client; sign-in issues a DweepOne session. Linking records an association without silently merging unrelated accounts.

**Expected boundary:** 503 when unconfigured, 401 invalid/replayed challenge or credential, 403 unavailable client/wrong link account, 409 existing account/link conflict.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-03 — Google client sign-in and explicit linking](../06-Feature-Documentation/03-google-sign-in.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-04

**Customer, vendor and administrator profiles — NOT RUN.**

**Requirement / actors:** FR-04; Customer, vendor and super admin editing their own supported profile fields.

**Setup:** The correct role is signed in; Cloudinary is configured for photo uploads. Use isolated data and configured providers where applicable.

**Procedure:**

1. Open the account/vendor/admin profile screen.
2. Edit the fields supported for that role or choose/crop a profile image.
3. Submit to the role-specific profile endpoint; reload the saved profile.
4. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Allowed display fields or photo metadata are saved for the same account. Role, access and password are not editable through profile payloads.

**Expected boundary:** 400 invalid fields/images; 401/403 role boundaries; upload configuration/provider errors remain explicit and do not expose signed credentials.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-04 — Customer, vendor and administrator profiles](../06-Feature-Documentation/04-profiles.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-05

**Vendor applications and business moderation — NOT RUN.**

**Requirement / actors:** FR-05; Vendor applicants; super admin owner/reviewer.

**Setup:** Vendor account exists; reviewer has the businesses grant. Source listing data must be supplied by the owner. Use isolated data and configured providers where applicable.

**Procedure:**

1. Vendor creates a hotel, restaurant or other supported service application.
2. Admin reviews the business and its submitted details/inventory.
3. Admin approves, rejects, requests corrections or suspends under allowed transitions.
4. Vendor corrects/resubmits a returned or rejected application; public catalogs select approved listings.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** The business enters the selected valid state, with review feedback/history where applicable and an incremented revision.

**Expected boundary:** 400 invalid categories/fields, 404 missing owned record, 409 stale revision, forbidden transition or unresolved commitments; 403 missing grant.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-05 — Vendor applications and business moderation](../06-Feature-Documentation/05-business-review.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-06

**Public service catalogs and contact discovery — NOT RUN.**

**Requirement / actors:** FR-06; Anonymous visitor, customer and listing-owning vendor.

**Setup:** The catalog API is available and vendors have approved records with valid category values. Use isolated data and configured providers where applicable.

**Procedure:**

1. Select Stay, Food, Rides, Sea experiences or SeaRoute.
2. Load the corresponding public businesses view and category-filtered cards.
3. Inspect available owner photos, location/contact details and related menu/service items.
4. Use the supported request action or external map/contact link.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** The visitor sees matching listings and may start a separate authenticated request workflow.

**Expected boundary:** Empty categories and unavailable API states are shown in the UI. Invalid private IDs and wrong roles are rejected server-side. Missing photos are labeled rather than invented.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-06 — Public service catalogs and contact discovery](../06-Feature-Documentation/06-service-catalogs.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-07

**Vendor inventory, pricing and operational bookings — NOT RUN.**

**Requirement / actors:** FR-07; Vendor operating an owned business; administrators reviewing operational booking history.

**Setup:** The vendor owns the business. New operational reservations require approved status; some maintenance actions allow additional states as coded. Use isolated data and configured providers where applicable.

**Procedure:**

1. Choose an owned business and inventory kind.
2. Set base/weekend prices, capacity, available status and optional per-date rules.
3. Inspect availability and submit a vendor-entered guest reservation with a request reference.
4. The transaction locks the business, checks capacity across days/slots and stores a confirmed booking or a conflict.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Inventory/date changes preserve checked commitments, or a confirmed operational booking stores its calculated total and occupied days.

**Expected boundary:** 400 bad inventory type/range; 404 missing item; 409 insufficient capacity, changed business or incompatible future commitments.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-07 — Vendor inventory, pricing and operational bookings](../06-Feature-Documentation/07-vendor-inventory-bookings.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-08

**Client service requests and owner decisions — NOT RUN.**

**Requirement / actors:** FR-08; Authenticated customer and the actual listing owner.

**Setup:** Approved supported stay/food/ride/sea listing; customer session; future requested start. Use isolated data and configured providers where applicable.

**Procedure:**

1. Customer chooses a supported listing and submits dates, guest/contact and service-specific details.
2. Server derives owner/type, validates idempotency and inserts pending status.
3. Vendor reads its inbox and confirms with availability acknowledgement/reply or declines.
4. Customer reads the reply or cancels an eligible request.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A pending request or authorized status transition is saved with appropriate inbox unread/read state.

**Expected boundary:** 400 invalid fields/availability acknowledgement; 401/403 session/role; 409 changed/unavailable service, mismatched replay or disallowed transition.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-08 — Client service requests and owner decisions](../06-Feature-Documentation/08-client-service-requests.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-09

**Restaurant table requests and availability — NOT RUN.**

**Requirement / actors:** FR-09; Customer and vendor with an approved restaurant.

**Setup:** An approved restaurant exists and its vendor configures table count/hours; customer signs in to request tables. Use isolated data and configured providers where applicable.

**Procedure:**

1. Browse the public restaurant directory and choose a date/time interval.
2. Check available labels and choose distinct tables.
3. Submit the pending request with guest details/requestId.
4. Owner confirms or declines with a reply; confirmation rechecks table capacity under the shared config lock.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A pending request is created; owner confirmation succeeds only when selected tables remain available, otherwise a conflict is returned.

**Expected boundary:** 400 malformed interval/labels; 404 unavailable restaurant; 409 missing config, conflicting table/hour settings or stale/started booking; 401 for protected anonymous calls.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-09 — Restaurant table requests and availability](../06-Feature-Documentation/09-restaurant-tables.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-10

**Admin directories, team permissions and audit — NOT RUN.**

**Requirement / actors:** FR-10; Super admin owner, reviewer, support and collector access levels.

**Setup:** Authenticated super_admin account; the specific route view/action is granted to its access level. Use isolated data and configured providers where applicable.

**Procedure:**

1. Sign in to the admin panel and load the permitted navigation.
2. Review directories, profiles, operational reservations or audit history according to access.
3. Owner creates reviewer/support/collector teammates or enables/disables eligible accounts.
4. Review the corresponding recorded action and refresh state.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Authorized records are listed or administrative state changes persist; protected writes produce audit entries where implemented.

**Expected boundary:** 403 missing grant, 400 malformed choice/ID, 409 ineligible or changed account/application. General service failures use 503.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-10 — Admin directories, team permissions and audit](../06-Feature-Documentation/10-admin-governance.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-11

**Island Explorer and location discovery — NOT RUN.**

**Requirement / actors:** FR-11; Anonymous visitors and all signed-in roles.

**Setup:** Browser supports the viewer; bundled data are served. Enhanced providers require configured access; reviewed API places require MongoDB. Use isolated data and configured providers where applicable.

**Procedure:**

1. Open Island Explorer and complete or skip the arrival camera flight.
2. Inspect imagery/terrain/provider status and toggle geographic layers.
3. Search or filter place categories, then select a marker/list item.
4. Read available details and use only supported safe actions.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** The user can inspect supported layers and location details with their source/verification status visible.

**Expected boundary:** Partial dataset/provider failures retain available categories/fallback imagery. Invalid geographic records are rejected rather than silently presented as verified.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-11 — Island Explorer and location discovery](../06-Feature-Documentation/11-island-explorer.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-12

**Building layers and optional photorealistic views — NOT RUN.**

**Requirement / actors:** FR-12; Visitors choosing building/provider layers; maintainers configuring reviewed model assets.

**Setup:** Valid local footprints exist; optional tiles/models require accessible assets, licensing and review metadata. Use isolated data and configured providers where applicable.

**Procedure:**

1. Enable building display and inspect the source/height basis.
2. Load local extrusions or attempt an available provider.
3. Optionally enable photorealistic mode; switch only after successful loading.
4. Disable or encounter a failure; restore base state and dispose resources.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** An enabled layer is visible or a fallback is retained; unloading does not leave duplicate/stale primitives.

**Expected boundary:** Asset failure/cancellation restores the earlier map; late asynchronous results are discarded or destroyed. Missing approved models do not justify invented landmarks.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-12 — Building layers and optional photorealistic views](../06-Feature-Documentation/12-building-visualization.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-13

**OSM import, place submissions and geography review — NOT RUN.**

**Requirement / actors:** FR-13; Vendor owners; super admin owner/reviewer; public map readers; import operator.

**Setup:** Attributed input data or an owned approved business; reviewer access for approval; valid island geometry. Use isolated data and configured providers where applicable.

**Procedure:**

1. Import attributed OSM features in dry-run/apply workflow or submit a vendor location.
2. Check source IDs and nearby normalized names for duplicates; claim only an eligible unclaimed imported record.
3. Review coordinates, source, category and relevant operator evidence.
4. Approve with verification note/accuracy label, or return/reject/hide/suspend.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A draft/pending/approved record is saved according to the action; only verified approved places with eligible linked businesses enter the public projection.

**Expected boundary:** 400 geometry/source/category errors; 403 permission; 409 duplicate, stale revision or unavailable review transition; 404 unavailable public details.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-13 — OSM import, place submissions and geography review](../06-Feature-Documentation/13-reviewed-places.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-14

**PlasticLoop intake, assignment and public waste map — NOT RUN.**

**Requirement / actors:** FR-14; Anonymous reporter; super admin owner; assigned collector; public map reader.

**Setup:** Reporter provides usable GPS or supported Maps link and contact; public grouping additionally needs coordinates/consent/review. Use isolated data and configured providers where applicable.

**Procedure:**

1. Choose category and supply contact plus GPS or Maps link; optionally consent to public grouping.
2. Submit the pending report.
3. Owner inspects details, assigns an active collector and approves an eligible coordinate report.
4. Public API groups approved eligible reports; assigned collectors inspect precise data.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A pending private report exists; assignment grants scoped collector access, and approved eligible groups may appear publicly.

**Expected boundary:** 400 bad contact/location or nonconsented approval; 403 role; 404 missing pending report/collector; 409 race on approval. Public response marks truncation if source cap is exceeded.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-14 — PlasticLoop intake, assignment and public waste map](../06-Feature-Documentation/14-plasticloop.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-15

**SOS directory and offline reuse — NOT RUN.**

**Requirement / actors:** FR-15; Public visitors needing contact information; data maintainers.

**Setup:** First successful load or a valid prior cache; current contact correctness requires separate review. Use isolated data and configured providers where applicable.

**Procedure:**

1. Open Island SOS from the Explorer.
2. Load static directory and reviewed emergency facilities independently.
3. Validate responses and cache successful data.
4. On failure/offline, reuse valid cached information; optionally cache the already-loaded application shell.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** User receives available contacts/facilities with verification/cache context or a clear unavailable state.

**Expected boundary:** Invalid fresh/cache data is rejected; absent valid cache and failed sources produce an unavailable message. Service-worker registration failure is tolerated.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-15 — SOS directory and offline reuse](../06-Feature-Documentation/15-island-sos.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-16

**Saint Martin Through the Years photo publishing — NOT RUN.**

**Requirement / actors:** FR-16; Super admin owner; anonymous and signed-in visitors.

**Setup:** Owner session and configured MongoDB/Cloudinary for uploads; administrator supplies sourced photos rather than fabricated history. Use isolated data and configured providers where applicable.

**Procedure:**

1. Open Admin Home → Add carousel photos or Island history.
2. Choose image, year, title, caption, source, optional exact date and slot; upload draft.
3. Review and publish; later edit/replace/unpublish/delete using the latest revision.
4. Visitors load the archive; slides advance every six seconds, with pause/manual controls and motion/accessibility gates.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Draft remains excluded from public selection until published; public slides are ordered by year/slot and rotate when eligible.

**Expected boundary:** 400 invalid metadata/bytes, 401/403 management auth, 409 stale/slot conflict. Upload/DB failures and retired asset cleanup need separate handling. UI distinguishes loading/empty/error/image failure.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-16 — Saint Martin Through the Years photo publishing](../06-Feature-Documentation/16-historical-photo-carousel.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-17

**Public Travel Notice board — NOT RUN.**

**Requirement / actors:** FR-17; Super admin owner; every visitor.

**Setup:** Owner account for management; database available; notice content must be supplied and checked by the publisher. Use isolated data and configured providers where applicable.

**Procedure:**

1. Open Travel Notice in admin navigation.
2. Create title, priority, details and source; optionally add a source link.
3. Publish after review; edit/unpublish/delete as needed.
4. Public board fetches newest updates, refreshes periodically/on focus and supports manual refresh.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A validated draft or revision-guarded update is saved; only published nondeleted notices appear publicly.

**Expected boundary:** 400 invalid content/action, 401/403 unauthorized management, 409 stale/missing current revision; public UI distinguishes an empty board from a failed fetch.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-17 — Public Travel Notice board](../06-Feature-Documentation/17-travel-notices.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-18

**SeaRoute QR arrival count and visitor display — NOT RUN.**

**Requirement / actors:** FR-18; Anonymous scanner/visitor; system maintainer.

**Setup:** Counter database is available; accepted scan occurs during the server-defined Bangladesh-time window. Use isolated data and configured providers where applicable.

**Procedure:**

1. Generate/open the incoming arrival QR link or use the supported arrival action.
2. Validate direction and optional scan reference.
3. Calculate reporting day and accept only incoming open-window submissions.
4. Deduplicate a supplied ID, update the total and return next-update timing.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Incoming accepted submission increments the date count, or ignored/duplicate/outside-hours response returns the current total.

**Expected boundary:** 400 invalid payload/direction/reference. Duplicate IDs yield counted=false and duplicate=true. Storage failure can leave scan registration/count inconsistent because writes are not atomic.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-18 — SeaRoute QR arrival count and visitor display](../06-Feature-Documentation/18-arrival-counter.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-19

**Reviewed historical map comparison — BLOCKED — reviewed aligned GIS imagery is absent.**

**Requirement / actors:** FR-19; Public Explorer visitor; maintainers of reviewed historical datasets.

**Setup:** Three or more approved snapshots with matching geometry/dimensions/provenance; current checked-in manifest has none. Use isolated data and configured providers where applicable.

**Procedure:**

1. Load history/manifest.json from the Explorer.
2. Filter approved snapshots and require at least three.
3. Validate matching bounds, CRS, dimensions, source/license/review and dates.
4. Display accepted snapshots in acquisition-date order, or show the pending/error state.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** A ready comparison is returned for valid data, or an honest pending/invalid state prevents unsupported comparison.

**Expected boundary:** Fewer than three reviewed snapshots yields pending, while malformed approved inputs throw validation errors. Current ready-state demonstration is BLOCKED by absent reviewed data.

**Actual:** No execution evidence; BLOCKED — reviewed aligned GIS imagery is absent.

**Review and cleanup:** [F-19 — Reviewed historical map comparison](../06-Feature-Documentation/19-historical-map-comparison.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## MAN-20

**Cloudinary media and image-registry maintenance — NOT RUN.**

**Requirement / actors:** FR-20; Authenticated profile/listing/content owners; separate image-maintenance token holder.

**Setup:** Cloudinary server credentials; owning role/session or registry token as appropriate; valid supported file bytes. Use isolated data and configured providers where applicable.

**Procedure:**

1. Select a role-specific upload action or authorized image-registry maintenance operation.
2. Validate metadata/base64/size/type; compute content digest where used.
3. Upload to the appropriate folder, validate returned metadata and persist references.
4. Serve public CDN URLs; handle replacement/archive/delete behavior specific to the caller.
5. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.

**Expected success:** Uploaded asset metadata is associated with its target, or registry metadata/archive state is changed under its own contract.

**Expected boundary:** 400 malformed media; registry 401 missing token and 405 method restrictions. Shared upload code distinguishes missing config, provider auth/capacity and other failure without logging raw signed errors.

**Actual:** No execution evidence; NOT RUN.

**Review and cleanup:** [F-20 — Cloudinary media and image-registry maintenance](../06-Feature-Documentation/20-media-storage.md); remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task.

## Cross-cutting browser acceptance

At narrow and wide viewports, check keyboard traversal, focus visibility, form labels, loading/empty/error states and readable contrast. Enable reduced motion, hide/show the tab and block CDN/map requests. For SOS, first populate a valid cache, then disconnect and inspect fallback behavior without calling a number. Record actual evidence before claiming accessibility or offline support. All these checks are NOT RUN.
