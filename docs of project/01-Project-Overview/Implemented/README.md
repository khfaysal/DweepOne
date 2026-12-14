# Implemented

[Overview](../README.md) · [Documentation home](../../README.md)

Based on the existing source audit; implementation status and live verification are separate. The links below retain feature-specific evidence and limitations.

| Feature | Scope / remaining work |
| --- | --- |
| [F-01 — Visitor homepage and service navigation](../../03-Feature-Guides/01-visitor-homepage.md) | Service links, responsive cards and Cloudinary cinemagraph with static/reduced-motion fallback. Browser layout and playback need manual evidence. |
| [F-02 — Password accounts and panel sessions](../../03-Feature-Guides/02-accounts-and-sessions.md) | Customer/vendor registration, role-scoped login/logout, password hashing, cookies, revocation and separate account storage. MongoDB integration NOT RUN. |
| [F-03 — Google client sign-in and explicit linking](../../03-Feature-Guides/03-google-sign-in.md) | Client-only verified ID-token flow, one-use nonce and explicit existing-account linking. Pure/mock checks pass; live flow and database integration NOT RUN. |
| [F-04 — Customer, vendor and administrator profiles](../../03-Feature-Guides/04-profiles.md) | Role-specific editable profile fields and photo UI; vendor profile defaults feed applications. Live account edits NOT RUN. |
| [F-05 — Vendor applications and business moderation](../../03-Feature-Guides/05-business-review.md) | Applications, correction feedback, resubmission, approval/rejection/suspension, ownership and revision checks. Full cross-panel DB flows NOT RUN. |
| [F-06 — Public service catalogs and contact discovery](../../03-Feature-Guides/06-service-catalogs.md) | Approved stays, food, rides, sea and SeaRoute listings, galleries and supported location/contact actions. Live listing counts/contact currency not inspected. |
| [F-07 — Vendor inventory, pricing and operational bookings](../../03-Feature-Guides/07-vendor-inventory-bookings.md) | Room/menu/seating/service inventory, weekday/weekend/date prices, capacity and vendor-entered confirmed reservations. Uses bookings, not the client request collection; DB integration NOT RUN. |
| [F-08 — Client service requests and owner decisions](../../03-Feature-Guides/08-client-service-requests.md) | Stays, food orders/seating inquiries, rides and sea requests; pending/confirmed/declined/cancelled states, scoped inbox and read indicators. Owner manually checks availability; this is not online payment or automatic inventory allocation. |
| [F-09 — Restaurant table requests and availability](../../03-Feature-Guides/09-restaurant-tables.md) | Owner-level table pool, labeled table selection, Dhaka-time rules, confirmation recheck and cancellations. Pending requests do not hold confirmed capacity; database concurrency test NOT RUN. |
| [F-10 — Admin directories, team permissions and audit](../../03-Feature-Guides/10-admin-governance.md) | Access-specific directories, reviewer/support/collector teammates, account enable/disable and selected audit writes. Admin reservation directory is not a unified view of all three booking models. |
| [F-11 — Island Explorer and location discovery](../../03-Feature-Guides/11-island-explorer.md) | Space-to-island arrival, map layers, markers, search/filtering, details and provider fallbacks. Static/mock tests pass; field accuracy and real-device rendering NOT RUN. |
| [F-13 — OSM import, place submissions and geography review](../../03-Feature-Guides/13-reviewed-places.md) | Import drafts, duplicate checks/claims, owner submissions, reviewer verification and safe public projection. Source OSM records are not automatically endorsed businesses. |
| [F-15 — SOS directory and offline reuse](../../03-Feature-Guides/15-island-sos.md) | Dated contact metadata and reviewed facilities with cache fallback. Current contact verification, actual device offline reload and emergency response are unverified. |
| [F-16 — Saint Martin Through the Years photo publishing](../../03-Feature-Guides/16-historical-photo-carousel.md) | Photo publishing exists; later updates add inline editing, optional source and two-second rotation. Live provider/browser checks remain pending. |
| [F-17 — Public Travel Notice board](../../03-Feature-Guides/17-travel-notices.md) | Owner publication with source/priority, optimistic revisions and anonymous public viewing. Mocked lifecycle/public-route tests pass; live publishing NOT RUN. |
| [F-20 — Cloudinary media and image-registry maintenance](../../03-Feature-Guides/20-media-storage.md) | Bounded image uploads, role/entity folders, public metadata reads and separate token-protected registry writes. CDN assets are not necessarily access-controlled drafts; audit performed no uploads or migrations. |

For live database, provider, accessibility and device checks, use the [manual test plan](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md). Verification pending alone does not mean implementation is absent.
