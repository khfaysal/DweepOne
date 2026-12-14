# Input validation catalog

Each group links to a current functional requirement and authoritative feature/source details. These are domain-specific checks; they do not imply every possible malicious input has been tested.



## VR-01

**FR-01 / Visitor homepage and service navigation**

Only recognized routes/category IDs select supported views. Motion eligibility checks reduced-motion, Save-Data and reported slow connection types; image fallback remains available.

**Authorization:** Public navigation is ungated. Account-only actions enforce their own backend role checks after navigation.

**Failure contract:** Video delivery errors retain the image. Autoplay rejection exposes a play control. Catalog/API errors belong to their destination components.

**Source and case links:** [F-01 — Visitor homepage and service navigation](../03-Feature-Guides/01-visitor-homepage.md); [TC-123](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-123).

## VR-02

**FR-02 / Password accounts and panel sessions**

Name 1–100 trimmed characters; normalized email up to 254 with format check. New customer passwords 12–128 characters; vendor/admin 8–32. Attempt windows are 15 minutes, with IP and applicable email limits.

**Authorization:** X-Dweep-Panel selects client/vendor/super-admin session namespace. requireRole rejects missing or wrong-role users; individual handlers add access/ownership rules.

**Failure contract:** 400 malformed input or role, 401 credentials/session, 403 wrong panel or disabled account, 409 duplicate email, 429 attempts. Unexpected failures use the shared 503 response.

**Source and case links:** [F-02 — Password accounts and panel sessions](../03-Feature-Guides/02-accounts-and-sessions.md); [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-096](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-096), [TC-097](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-097), [TC-098](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-098).

## VR-03

**FR-03 / Google client sign-in and explicit linking**

Credential length at most 16000; nonce is 64 hexadecimal characters. Verified email, accepted issuer, matching audience and unexpired exp are checked. Challenge lifetime is ten minutes.

**Authorization:** Only the customer panel/account path is accepted; link mode additionally binds the challenge to the signed-in client and requires matching email.

**Failure contract:** 503 when unconfigured, 401 invalid/replayed challenge or credential, 403 unavailable client/wrong link account, 409 existing account/link conflict.

**Source and case links:** [F-03 — Google client sign-in and explicit linking](../03-Feature-Guides/03-google-sign-in.md); [TC-037](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-037), [TC-038](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-038), [TC-039](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-039).

## VR-04

**FR-04 / Customer, vendor and administrator profiles**

Admin name ≤100, title ≤100, contact ≤150, bio ≤1000. Vendor fields use the shared profileFields limits, category/type membership and email/website checks. Photo bytes must be supported PNG/JPEG/WebP and ≤3 MiB.

**Authorization:** Profile handlers use authenticated account ID and role. Whitelisting drops attempted access/status changes.

**Failure contract:** 400 invalid fields/images; 401/403 role boundaries; upload configuration/provider errors remain explicit and do not expose signed credentials.

**Source and case links:** [F-04 — Customer, vendor and administrator profiles](../03-Feature-Guides/04-profiles.md); [TC-005](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-005), [TC-006](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-006), [TC-067](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-067), [TC-068](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-068), [TC-069](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-069), [TC-120](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-120), [TC-121](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-121).

## VR-05

**FR-05 / Vendor applications and business moderation**

Category/type-specific choices, business name ≤120, bio ≤1500, location ≤200, contact ≤150. Review revisions must be nonnegative safe integers. Correction requires area ≤200, note ≤1000 and suggestion ≤1000.

**Authorization:** Vendors operate only on ownerId-matching businesses. Owner/reviewer grant controls administrative business review. Client-supplied owner/status is not accepted during creation.

**Failure contract:** 400 invalid categories/fields, 404 missing owned record, 409 stale revision, forbidden transition or unresolved commitments; 403 missing grant.

**Source and case links:** [F-05 — Vendor applications and business moderation](../03-Feature-Guides/05-business-review.md); [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022), [TC-111](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-111), [TC-112](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-112), [TC-113](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-113), [TC-114](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-114), [TC-115](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-115), [TC-116](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-116), [TC-117](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-117), [TC-118](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-118), [TC-119](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-119).

## VR-06

**FR-06 / Public service catalogs and contact discovery**

Listing categories are validated on write. Map coordinates require a valid latitude/longitude pair; photo galleries resolve actual URL metadata and fall back when absent.

**Authorization:** GET catalog views are public; general vendor business GET/POST remain protected. A visible card does not authorize a private booking.

**Failure contract:** Empty categories and unavailable API states are shown in the UI. Invalid private IDs and wrong roles are rejected server-side. Missing photos are labeled rather than invented.

**Source and case links:** [F-06 — Public service catalogs and contact discovery](../03-Feature-Guides/06-service-catalogs.md); [TC-032](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-032), [TC-033](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-033), [TC-045](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-045), [TC-046](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-046), [TC-060](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-060), [TC-061](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-061).

## VR-07

**FR-07 / Vendor inventory, pricing and operational bookings**

Prices 0–1,000,000 with two-decimal precision; non-menu capacity 1–10000; valid seating HH:MM slots; room stays 1–90 nights; quantity 1–10000. Date override capacity can be zero.

**Authorization:** ownedBusiness/manageBusiness scope by authenticated vendor. Item IDs must belong to that business. The main admin booking directory has separate read grants.

**Failure contract:** 400 bad inventory type/range; 404 missing item; 409 insufficient capacity, changed business or incompatible future commitments.

**Source and case links:** [F-07 — Vendor inventory, pricing and operational bookings](../03-Feature-Guides/07-vendor-inventory-bookings.md); [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022), [TC-111](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-111), [TC-112](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-112), [TC-113](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-113), [TC-114](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-114), [TC-115](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-115), [TC-116](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-116), [TC-117](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-117), [TC-118](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-118), [TC-119](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-119).

## VR-08

**FR-08 / Client service requests and owner decisions**

Future start within 180 days; stay 1–90 nights; applicable end time after start same day; quantity/guests 1–1000; guest ≤100, contact ≤150, optional message ≤1500 and ride pickup ≤200. UUID-shaped requestId and safe revision required.

**Authorization:** Customer and vendor lists scope customerId/ownerId. Only owning vendor may confirm/decline; eligible cancellation is scoped to the participating caller.

**Failure contract:** 400 invalid fields/availability acknowledgement; 401/403 session/role; 409 changed/unavailable service, mismatched replay or disallowed transition.

**Source and case links:** [F-08 — Client service requests and owner decisions](../03-Feature-Guides/08-client-service-requests.md); [TC-091](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-091), [TC-092](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-092), [TC-093](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-093), [TC-094](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-094), [TC-095](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-095).

## VR-09

**FR-09 / Restaurant table requests and availability**

At least 30 minutes, future within 180 days, opening/closing on the same day, table count/quantity 1–1000 and unique recognized labels. Config changes cannot invalidate existing future confirmed reservations.

**Authorization:** Public directory GET is anonymous; availability and own history require customer role; settings/decisions require owner-scoped vendor role.

**Failure contract:** 400 malformed interval/labels; 404 unavailable restaurant; 409 missing config, conflicting table/hour settings or stale/started booking; 401 for protected anonymous calls.

**Source and case links:** [F-09 — Restaurant table requests and availability](../03-Feature-Guides/09-restaurant-tables.md); [TC-099](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-099), [TC-100](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-100), [TC-101](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-101), [TC-102](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-102), [TC-103](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-103), [TC-104](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-104), [TC-105](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-105).

## VR-10

**FR-10 / Admin directories, team permissions and audit**

Search strings ≤100 are regex-escaped; account IDs must be 24 hex characters. Teammate access is limited to reviewer/support/collector; admin password policy applies. Review/action fields have domain limits.

**Authorization:** Grants are checked server-side, not only hidden in navigation. Owner cannot use the disable route to change arbitrary owner-admin targets outside its allowed target filter.

**Failure contract:** 403 missing grant, 400 malformed choice/ID, 409 ineligible or changed account/application. General service failures use 503.

**Source and case links:** [F-10 — Admin directories, team permissions and audit](../03-Feature-Guides/10-admin-governance.md); [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022).

## VR-11

**FR-11 / Island Explorer and location discovery**

GeoJSON and coordinates are validated; frontend location contract limits the island area to longitude 92.30–92.35 and latitude 20.56–20.65. Verified records require source/date evidence; action URLs are constrained.

**Authorization:** Public map access needs no login. Submission/moderation happens through separate protected place APIs.

**Failure contract:** Partial dataset/provider failures retain available categories/fallback imagery. Invalid geographic records are rejected rather than silently presented as verified.

**Source and case links:** [F-11 — Island Explorer and location discovery](../03-Feature-Guides/11-island-explorer.md); [TC-007](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-007), [TC-008](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-008), [TC-034](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-034), [TC-035](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-035), [TC-036](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-036), [TC-047](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-047), [TC-048](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-048), [TC-049](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-049), [TC-050](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-050), [TC-051](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-051), [TC-052](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-052), [TC-053](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-053), [TC-054](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-054), [TC-055](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-055), [TC-056](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-056), [TC-057](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-057), [TC-058](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-058), [TC-059](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-059).

## VR-12

**FR-12 / Building layers and optional photorealistic views**

Height provenance distinguishes surveyed/verified/OSM/floor estimates/unknown. Model URI/coordinates/placement, license/review and exclusion bounds are validated; path traversal and duplicate IDs are rejected.

**Authorization:** Public viewing is read-only. Provider tokens are browser-visible asset credentials, not user login authorization. No public model-authoring endpoint was found.

**Failure contract:** Asset failure/cancellation restores the earlier map; late asynchronous results are discarded or destroyed. Missing approved models do not justify invented landmarks.

**Source and case links:** [F-12 — Building layers and optional photorealistic views](../03-Feature-Guides/12-building-visualization.md); [TC-009](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-009), [TC-010](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-010), [TC-011](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-011), [TC-012](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-012), [TC-013](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-013), [TC-014](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-014), [TC-015](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-015), [TC-016](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-016), [TC-017](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-017), [TC-018](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-018), [TC-019](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-019), [TC-020](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-020), [TC-063](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-063), [TC-064](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-064), [TC-065](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-065), [TC-066](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-066).

## VR-13

**FR-13 / OSM import, place submissions and geography review**

GeoJSON Point [longitude,latitude] inside island bounds; source name ≤120, HTTPS source/date, name ≤120, description ≤1500, position note ≤300; up to 4 credited images and 10 restrictions. Scuba requires linked business and operator/eligibility evidence.

**Authorization:** Vendor must own an approved category-compatible business. Owner/reviewer may moderate; revisions and status guards protect concurrent review.

**Failure contract:** 400 geometry/source/category errors; 403 permission; 409 duplicate, stale revision or unavailable review transition; 404 unavailable public details.

**Source and case links:** [F-13 — OSM import, place submissions and geography review](../03-Feature-Guides/13-reviewed-places.md); [TC-047](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-047), [TC-048](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-048), [TC-049](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-049), [TC-050](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-050), [TC-051](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-051), [TC-052](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-052), [TC-053](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-053), [TC-054](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-054), [TC-055](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-055), [TC-056](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-056), [TC-057](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-057), [TC-058](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-058), [TC-059](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-059), [TC-070](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-070), [TC-071](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-071), [TC-072](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-072), [TC-073](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-073), [TC-074](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-074), [TC-075](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-075), [TC-076](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-076), [TC-077](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-077), [TC-082](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-082), [TC-083](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-083), [TC-084](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-084), [TC-085](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-085), [TC-086](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-086).

## VR-14

**FR-14 / PlasticLoop intake, assignment and public waste map**

Known waste categories; name ≤100; phone text ≤40 with 6–20 digits and permitted punctuation; optional email ≤254; GPS coordinate/accuracy checks; safe supported Maps links; consent only effective with geometry.

**Authorization:** Intake is public. Precise reads require owner or collector; collectors are filtered by assignedCollectorId. Only owner approves/assigns.

**Failure contract:** 400 bad contact/location or nonconsented approval; 403 role; 404 missing pending report/collector; 409 race on approval. Public response marks truncation if source cap is exceeded.

**Source and case links:** [F-14 — PlasticLoop intake, assignment and public waste map](../03-Feature-Guides/14-plasticloop.md); [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023), [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024), [TC-025](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-025), [TC-026](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-026), [TC-027](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-027), [TC-028](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-028), [TC-029](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-029), [TC-030](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-030), [TC-031](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-031).

## VR-15

**FR-15 / SOS directory and offline reuse**

Directory version/date, unique IDs, short phone strings, source labels/HTTPS URLs. Facility list is limited and accepts only verified emergency locations with the frontend location contract.

**Authorization:** Public read-only access. Facility approval belongs to the place-review workflow, not to directory visitors.

**Failure contract:** Invalid fresh/cache data is rejected; absent valid cache and failed sources produce an unavailable message. Service-worker registration failure is tolerated.

**Source and case links:** [F-15 — SOS directory and offline reuse](../03-Feature-Guides/15-island-sos.md); [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023), [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024), [TC-025](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-025), [TC-026](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-026), [TC-027](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-027), [TC-028](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-028), [TC-029](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-029), [TC-030](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-030), [TC-031](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-031).

## VR-16

**FR-16 / Saint Martin Through the Years photo publishing**

Year 1850–current UTC year; slot integer 1–30; optional real photo date must match year and not be future. Title ≤120, description ≤1200, source ≤300. JPEG/PNG/WebP and ≤3 MiB.

**Authorization:** Owner-only management endpoint; public GET is anonymous. Revision checks reject stale edits; published-slot collisions return conflict.

**Failure contract:** 400 invalid metadata/bytes, 401/403 management auth, 409 stale/slot conflict. Upload/DB failures and retired asset cleanup need separate handling. UI distinguishes loading/empty/error/image failure.

**Source and case links:** [F-16 — Saint Martin Through the Years photo publishing](../03-Feature-Guides/16-historical-photo-carousel.md); [TC-078](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-078), [TC-079](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-079), [TC-080](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-080), [TC-081](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-081).

## VR-17

**FR-17 / Public Travel Notice board**

Title ≤160, body ≤5000, source ≤300; source URL optional HTTP(S), ≤2000 and without embedded credentials. Mutation IDs/revisions are validated.

**Authorization:** Only owner-level super_admin manages notices. Public GET requires no login; browser origin checks apply to shared POST wrapper.

**Failure contract:** 400 invalid content/action, 401/403 unauthorized management, 409 stale/missing current revision; public UI distinguishes an empty board from a failed fetch.

**Source and case links:** [F-17 — Public Travel Notice board](../03-Feature-Guides/17-travel-notices.md); [TC-106](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-106), [TC-107](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-107), [TC-108](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-108), [TC-109](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-109), [TC-110](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-110).

## VR-18

**FR-18 / SeaRoute QR arrival count and visitor display**

Direction incoming/outgoing; default incoming. Optional scanId is 8–80 alphanumeric/underscore/hyphen characters. Outgoing and outside-hours scans do not increment.

**Authorization:** The endpoint is public and lacks operator, issued-ticket or identity authorization. Origin validation is not a replacement for these missing trust checks.

**Failure contract:** 400 invalid payload/direction/reference. Duplicate IDs yield counted=false and duplicate=true. Storage failure can leave scan registration/count inconsistent because writes are not atomic.

**Source and case links:** [F-18 — SeaRoute QR arrival count and visitor display](../03-Feature-Guides/18-arrival-counter.md); [TC-087](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-087), [TC-088](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-088), [TC-089](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-089), [TC-090](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-090).

## VR-19

**FR-19 / Reviewed historical map comparison**

Version 1; unique IDs; real dated acquisitions/reviews; HTTPS source; license/limitations; EPSG:4326 and aligned=true; identical dimensions/bounds inside the island area; constrained local image paths.

**Authorization:** Public reading only. No admin publishing API for this manifest is established; maintainers curate source-controlled data.

**Failure contract:** Fewer than three reviewed snapshots yields pending, while malformed approved inputs throw validation errors. Current ready-state demonstration is BLOCKED by absent reviewed data.

**Source and case links:** [F-19 — Reviewed historical map comparison](../03-Feature-Guides/19-historical-map-comparison.md); [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023), [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024), [TC-025](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-025), [TC-026](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-026), [TC-027](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-027), [TC-028](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-028), [TC-029](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-029), [TC-030](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-030), [TC-031](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-031).

## VR-20

**FR-20 / Cloudinary media and image-registry maintenance**

Image bytes ≤3 MiB and recognized PNG/JPEG/WebP headers; canonical base64 where required. Registry name ≤100, category ≤80, altText ≤500; IDs are SHA-256-shaped 64 hex characters.

**Authorization:** Profile/vendor/history uploads use role/ownership gates. Generic registry writes compare Authorization: Bearer IMAGE_ADMIN_TOKEN; GET reads nonarchived metadata publicly.

**Failure contract:** 400 malformed media; registry 401 missing token and 405 method restrictions. Shared upload code distinguishes missing config, provider auth/capacity and other failure without logging raw signed errors.

**Source and case links:** [F-20 — Cloudinary media and image-registry maintenance](../03-Feature-Guides/20-media-storage.md); [TC-040](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-040), [TC-041](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-041), [TC-042](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-042), [TC-043](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-043), [TC-044](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-044), [TC-062](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-062), [TC-096](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-096), [TC-097](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-097), [TC-098](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-098).
