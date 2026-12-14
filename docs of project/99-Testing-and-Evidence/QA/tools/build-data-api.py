raise SystemExit("Historical authoring script: do not regenerate the simplified handbook from the old audit model.")
from pathlib import Path
R=Path(__file__).resolve().parents[3]
def w(p,s): (R/p).write_text(s.strip()+'\n')
def source(p): return f'[{p}](../../{p})'
rows=[
('users','ObjectId','email, role, createdAt; legacy records may retain authentication fields','Global identity registry; role record shares _id','Unique email','src/server/account-storage.js'),
('clients','ObjectId','name, email, role, passwordHash when present, disabled, epoch, photo, timestamps','Customer detail record; service/table customerId points here','Unique email','src/server/account-storage.js'),
('vendors','ObjectId','name, email, passwordHash, vendorProfile object, disabled, epoch','Provider detail; businesses.ownerId and restaurantTables._id','Unique email','src/server/account-storage.js'),
('superAdmins','ObjectId','name, email, passwordHash, access, profile fields, disabled, epoch','Administrative detail; owner/reviewer/support/collector access','Unique email','src/server/account-storage.js'),
('sessions','SHA-256 token hash string','userId:ObjectId, panel:string, epoch:number, expiresAt:Date','Opaque session referencing account identity','expiresAt TTL, expireAfterSeconds 0','src/server/auth.js'),
('authAttempts','Hashed attempt-key string','count:number, expiresAt:Date','Login/registration attempt window; not a user FK','expiresAt TTL, expireAfterSeconds 0','src/server/auth.js'),
('googleLoginChallenges','Nonce digest string','userId:string or null, link:boolean, expiresAt:Date','Single-use browser-bound challenge; optional existing customer','expiresAt TTL, expireAfterSeconds 0','src/server/google-auth.js'),
('googleIdentities','Google subject string','userId:ObjectId, createdAt:Date','Client identity association; _id identifies Google subject','Unique userId','src/server/google-auth.js'),
('businesses','ObjectId','ownerId:ObjectId, category/service subtype, name, description, contact, location/mapLocation, status, revision, reviewHistory array, photos','Vendor applications and approved listings; embedded profile snapshot','ownerId/_id; status/_id','src/server/platform.js'),
('inventory','ObjectId','businessId:ObjectId, kind, name, price, weekendPrice, capacity, slots, available, dates array, deleted','Items belong to a business; embedded per-date rules','businessId/_id','src/server/platform.js'),
('bookings','ObjectId','businessId, itemId, guest/contact, date/end/days, slot, quantity, total, requestId, status','Operational allocation of inventory; confirmed total is stored','businessId/date; itemId/status/date','src/server/platform.js'),
('serviceRequests','ObjectId','businessId, ownerId, customerId:ObjectIds; requestId, kind, date/start/end/endDate, quantity, guests, guest/contact/message, status, revision, reply/read times','Manual customer-provider decision; distinct from inventory booking','Unique customerId/requestId; ownerId/_id; businessId/status/date','src/server/service-requests.js'),
('restaurantTables','Vendor ObjectId','count:number, opens/closes:HH:mm, revision:number','One shared configuration per vendor, across dish listings','Default _id only','src/server/table-reservations.js'),
('tableReservations','ObjectId','ownerId, customerId:ObjectIds; requestId, date/start/end, tables:string array, quantity, guests, guest/contact, status, reply/read times','Owner-level table pool; pending records do not reserve capacity','Unique customerId/requestId; ownerId/date/status','src/server/table-reservations.js'),
('adminAuditLogs','ObjectId','actorId, actor, action, subject, note, createdAt','Selected administrative mutations; subject is descriptive text, not an enforced FK','createdAt descending','src/server/platform.js'),
('places','ObjectId','businessId optional ObjectId, sourceId optional string, geometry:GeoJSON Point, name/category, source/verification objects, status, revision, images/restrictions','Optional business association and reviewed geography; [longitude, latitude] order','2dsphere geometry; status/_id; partial unique businessId and sourceId','src/server/places.js'),
('wasteReports','ObjectId','reporterName/contact/email, geometry/maps link, accuracy, category, consent, status/review, assignedCollectorId:string','Private report and optional assigned collector; public projection is grouped','status/consent/review.status; geometry 2dsphere; assignedCollectorId/createdAt','src/server/wasteMap.js'),
('plasticLoopHistory','ObjectId','year:number, acquisitionDate:string or empty, displayOrder, title/description/source, url/cloudinaryPublicId, published/deleted, revision, retiredAssets','Homepage photo metadata; bytes stored in Cloudinary','Unique published/displayOrder only where published=true; updatedAt','src/server/plasticloop-history.js'),
('travelNotices','ObjectId','title/body/source/sourceUrl, priority, published/deleted, revision, createdAt/updatedAt','Public notices selected by publication state','published/updatedAt','src/server/travel-notices.js'),
('images','SHA-256 content digest string','name/category/alt/decorative metadata, delivery URL/provider ID, archived, timestamps','Generic image registry; separate from role-specific content metadata','archived/_id','src/server/images.js'),
('seaRouteDailyCounts','Reporting date string','count:number, updatedAt:Date','Incoming count for period beginning 06:00 Bangladesh time','Default _id only','src/server/sea-route-visitors.js'),
('seaRouteVisitorScans','Caller scanId string','date, direction, createdAt','Optional deduplication record; inserted only when ID supplied','date/createdAt; no TTL declared','src/server/sea-route-visitors.js')]
w('02-Database-and-API/Database/collection-dictionary.md','# Collection dictionary\n\nThe source declares 22 logical MongoDB collections. This is a document model derived from storage and write paths, not a database dump or a claim that every collection exists in production. Fields below are principal persisted fields, not an exhaustive JSON Schema. Optional and legacy data require reading the linked validators. BSON Date and canonical date/time strings are intentionally different types.\n\n| Collection | _id | Principal fields / types | Relationship and purpose | Declared secondary indexes | Source |\n| --- | --- | --- | --- | --- | --- |\n'+'\n'.join('| '+' | '.join([*r[:-1],source(r[-1])])+' |' for r in rows)+'\n\n[Identity/commerce ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) and [geography/content ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) depict logical references. MongoDB does not enforce these as SQL foreign keys. User role records share IDs; they are not four independently registered identities. See [transaction and index notes](relationships-indexes-and-transactions.md).')
w('02-Database-and-API/Database/relationships-indexes-and-transactions.md','''# Relationships, indexes and transaction boundaries

[database.js](../../src/server/database.js) initializes requested indexes lazily per collection and retries initialization after a failure. It uses a pool size of five and a five-second server-selection timeout. These settings are code configuration, not throughput measurements. `transaction(work)` uses a MongoDB session and `withTransaction`; transaction-capable deployment is a prerequisite.

| Operation | Integrity mechanism | Important limit |
| --- | --- | --- |
| Account creation | Registry and role-detail inserts share a transaction; unique email indexes | Legacy records remain readable; login does not migrate them |
| Business edit/moderation | Ownership/status/revision filter; review audit in same transaction | General edit retains status; not automatic reapproval |
| Inventory booking | Business mutation serializes capacity calculation and booking write | Separate from customer service-request capacity |
| Service request creation/confirmation | Lock approved business via bookingRevision; unique customer/request ID; scoped revision transitions | Confirmation is vendor availability acknowledgement, not inventory allocation |
| Table settings/reservation/confirmation | Shared owner configuration write serializes overlapping checks | Pending requests do not hold tables; confirmation must recheck |
| Geography review | Revision/state condition and audit transaction | Import and source claims still need actual review |
| Historical photo publication | Conditional revision update; partial unique published slot | Cloudinary and MongoDB are separate systems; compensation is best effort |
| Arrival scan | Optional unique scan ID insert, followed by daily increment | Not one transaction; partial failure can leave mismatched count/dedup state |

A unique index is narrower than a complete business rule. `places` separately enforces optional businessId/sourceId uniqueness, while approximate name/distance duplicate detection remains application logic. Published history uniqueness applies only where `published:true`; draft slot reuse is possible. History publication is capped by validated slots 1–30 and the public query's limit.

TTL indexes remove expired sessions, auth attempts and Google challenges asynchronously. Authentication also checks expiry, so TTL cleanup timing does not define session validity. There is no declared TTL for arrival scans, reports, notices or audit logs in these modules.

Deletion is usually stateful: businesses/inventory mark deleted, notices/history unpublish and mark deleted, generic images archive. Guards against future confirmed commitments are domain-specific; do not assume a universal cascading delete across all three booking models. See [business route](../../src/server/routes/businesses.js), [vendor route](../../src/server/routes/vendor.js), [table route](../../src/server/routes/table-reservations.js) and [service request route](../../src/server/routes/service-requests.js).

Concurrent transaction behavior is an integration acceptance item. The five database cases did not execute in this audit; passing pure date/overlap calculations cannot prove deployment isolation.
''')
w('02-Database-and-API/Database/privacy-retention-and-migration-boundaries.md','''# Privacy, retention and migration boundaries

Private account, guest and reporter information is stored server-side. Public APIs use feature-specific projections. Waste publication additionally groups coordinates into 0.01-degree cells, omits groups below three reports and only enables density when totals reach 30 across at least five groups. These rules reduce exposure but are not a formal anonymity proof.

| Data family | Existing lifecycle | Unverified or absent policy |
| --- | --- | --- |
| Sessions/attempts/challenges | Explicit expiry with TTL cleanup | Operational cleanup timing not measured |
| Accounts | Disabled state/epoch; legacy role-storage fallback | Retention, erasure and audit policy not established here |
| Bookings/requests/tables | Status transitions and scoped reads | No general retention/purge schedule demonstrated |
| Waste contact/location | Precise access restricted; public aggregation | Contact retention, completion evidence and removal policy need decisions |
| Photos/notices | Draft/published/deleted states; photo asset retirement retries | Draft CDN URL confidentiality and deletion completeness need live checks |
| Generic images | Archive removes from public API | Archive does not necessarily destroy CDN bytes |
| Arrival scans/audit | Persisted records; no TTL in declarations | Retention and recovery policy remains unspecified |

The [account storage module](../../src/server/account-storage.js) supports old users records until an explicit migration. Documentation generation performs no migration, seeding or production query. Image migration and admin-creation scripts are operational tools, not safe read-only verification commands; they were not run as part of this stage.

Source references: [wasteMap.js](../../src/server/wasteMap.js), [history route](../../src/server/routes/admin-plasticloop-history.js), [images route](../../src/server/routes/images.js), [arrival module](../../src/server/sea-route-visitors.js). Proposed policy and recovery work belongs in the [backlog](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md). Never include real passwords, tokens, contacts or database URLs in evaluation evidence.
''')
routes=[('auth','GET, POST','Public registration/login and Google setup; profile/customer, session and linking checks per action','account-and-administration-api.md'),('admin','GET, POST','super_admin plus access grants; dispatcher also routes separate public notices','account-and-administration-api.md'),('businesses','GET, POST','Approved public catalog GET; vendor ownership for management','business-and-reservation-api.md'),('vendor','GET, POST','Vendor plus owned business for operational actions','business-and-reservation-api.md'),('service-requests','GET, POST','Customer by default; vendor when view=vendor; scoped records','business-and-reservation-api.md'),('table-reservations','GET, POST','Public view=restaurants; customer or vendor elsewhere','business-and-reservation-api.md'),('places','GET','Public reviewed-place projection/details','geography-environment-and-content-api.md'),('pois','GET','Public alias of reviewed-place list','geography-environment-and-content-api.md'),('vendor-places','GET, POST','Vendor with owned approved compatible business for submission','geography-environment-and-content-api.md'),('admin-places','GET, POST','super_admin owner/reviewer','geography-environment-and-content-api.md'),('waste-map','GET','Public generalized groups','geography-environment-and-content-api.md'),('waste-reports','POST','Public intake; validated personal/location data','geography-environment-and-content-api.md'),('admin-waste-map','GET, POST','Owner/assigned collector reads; owner review/assignment','geography-environment-and-content-api.md'),('plasticloop-history','GET','Public published photos','geography-environment-and-content-api.md'),('admin-plasticloop-history','GET, POST','super_admin owner (legacy missing access treated as owner)','geography-environment-and-content-api.md'),('travel-notices','GET','Public published notices','geography-environment-and-content-api.md'),('admin-travel-notices','GET, POST','super_admin owner (legacy missing access treated as owner)','geography-environment-and-content-api.md'),('sea-route-visitors','GET, POST','No login; direction/time/optional ID checks only','geography-environment-and-content-api.md'),('images','GET, POST, PATCH, DELETE','GET public; writes require IMAGE_ADMIN_TOKEN bearer token','media-api-and-error-contracts.md')]
w('02-Database-and-API/API/route-and-authorization-matrix.md','# Route and authorization matrix\n\nThese are 19 logical route handlers, not 19 independently deployed services. All paths use the same origin. JSON write contracts and panel cookies apply unless a row states otherwise. This is source-derived reference documentation, not a captured live OpenAPI specification.\n\n| Path | Methods | Caller / guard | Contract | Source |\n| --- | --- | --- | --- | --- |\n'+'\n'.join(f'| `/api/{p}` | {m} | {a} | [Details]({d}) | {source("src/server/routes/"+p+".js")} |' for p,m,a,d in routes)+'''

## Deployment aliases

[vercel.json](../../vercel.json) rewrites notice routes to `/api/admin?travelNotices=public` or `manage`; service requests to `/api/table-reservations?serviceRequests=1`; and five waste/history routes to `/api/plasticloop?plasticloopRoute=<route-name>`. The dispatcher invokes the appropriate handler, which retains its own permission checks. A path containing `admin` is therefore not sufficient evidence that every branch is authenticated.

[scripts/local-api.js](../../scripts/local-api.js) maps logical routes directly for local development. Twelve source API entry files serve the logical routes in production. The local adapter parses POST/PATCH JSON with a 4.5 MiB body ceiling; hosting ingress behavior should be checked independently.

Most handlers return `{error: "message"}` on known failures and no-store responses. Successful shapes vary by route; do not expect one universal envelope. See the [error contract](media-api-and-error-contracts.md) before implementing a consumer.
''')
w('02-Database-and-API/API/account-and-administration-api.md','''# Account and administration API

Source: [auth handler](../../src/server/routes/auth.js), [Google flow](../../src/server/google-auth.js), [admin handler](../../src/server/routes/admin.js). Protected browser calls carry the appropriate cookie and `X-Dweep-Panel` (`client`, `vendor`, `super-admin`). The legacy absent-panel behavior is supported by the auth helper; consumers should use the panel explicitly.

| Request | Input / purpose | Success |
| --- | --- | --- |
| GET `/api/auth` | Read current panel session | 200 `{user}`; unauthenticated user can be null |
| POST auth `register` | name, email, password, role customer/vendor | 201 `{user}`; no automatic login |
| POST auth `login` | email, password | 200 `{user}` plus session cookie |
| POST auth `logout` | action | 204 and session revocation |
| GET auth `?view=profile` | Customer session | 200 `{profile:{photo}}` |
| POST auth `profilePhoto` | Customer; canonical base64 `data` | 200 `{profile:{photo}}` |
| GET auth `?view=google` | Client configuration | Google availability/client configuration response |
| POST auth `google-challenge`, `google`, `google-link` | Challenge intent / credential flow | Action-specific response defined by Google handler; no server client secret exchange |
| GET `/api/admin?view=...` | Authorized admin view | Overview, directory page, profile or selected inventory |
| POST admin review action | id, revision; reason/change fields where required | 200 `{saved:true}` |
| POST admin `teammate` | name/email/password and reviewer/support/collector access | 200 saved; owner only |
| POST admin `disable` / `enable` | target id | 200 saved; owner only; epoch invalidates sessions |
| POST admin `profile` / `profilePhoto` | Own permitted profile fields or image data | 200 `{profile}` |

Admin grants: owner has overview/businesses/accounts/reservations/activity/team; reviewer overview/businesses/activity; support overview/accounts/reservations; collector overview. `providers` and `business-inventory` use the businesses grant. The separate waste, geography and content handlers enforce their own access rules. The reservations directory reads operational `bookings`, not all client/table requests.

Review actions are `approve`, `reject`, `correct`, `suspend`, `reactivate`. Rejection/correction/suspension require a reason; correction also requires change area and suggestion. Stale revision or invalid state returns 409. Team creation cannot create another owner through this action. Disable/enable cannot target protected owner records.

Illustrative request shape only; credentials below are placeholders, not a runnable account:

```json
{"action":"login","email":"visitor@example.invalid","password":"<user supplied password>"}
```

Passwords and tokens are never returned in public user projections. Account validation failures return 400, missing/invalid authentication 401, denied role/access 403, conflicts 409 and throttling 429. The shared wrapper converts unknown failures to 503. Google live verification and database integration are NOT RUN; [F-02](../03-Feature-Guides/02-accounts-and-sessions.md) and [F-03](../03-Feature-Guides/03-google-sign-in.md) link exact cases.
''')
w('02-Database-and-API/API/business-and-reservation-api.md','''# Business and reservation API

The three reservation models have different contracts. A generic service request does not reduce inventory; a pending table reservation does not hold capacity. See [F-07](../03-Feature-Guides/07-vendor-inventory-bookings.md), [F-08](../03-Feature-Guides/08-client-service-requests.md) and [F-09](../03-Feature-Guides/09-restaurant-tables.md).

## Business catalog and vendor operations

GET `/api/businesses?view=stays|food|rides|sea|searoute` returns `{businesses:[...]}` with approved listings, category-specific fields and available menu/services where applicable. Sea-route public projection excludes contact. Without a recognized public catalog, the route requires vendor authentication and returns owned businesses or `?id=...` detail.

POST `/api/businesses` creates an application (action absent or `create`) and returns 201 `{business}` with pending status. `edit`, `resubmit` and `delete` require id/revision/ownership; successful updates return `{business,deleted}`. Resubmission uses the vendor profile and only accepts returned/rejected applications. Deletion guards selected future confirmed commitments and soft-deletes inventory. Approved ordinary edits retain status.

GET `/api/vendor?view=profile` and POST `profile`/`profilePhoto` manage the provider profile. Other GETs require businessId: default returns `{business,items,reservations}`, `view=reservations` a page, and `view=availability` item/date pricing and slot remaining counts. POST operations include `details`, `item`, `date`, `reserve`, `cancel`, `deleteItem`, `photo`, with action-specific itemId/bookingId/businessId fields. The [vendor source](../../src/server/routes/vendor.js) defines exact optional fields and return envelopes. Business locking prevents conflicting capacity changes; new inventory/reservation creation depends on approval, while some maintenance actions allow other states.

Room date ranges exclude checkout, support 1–90 nights, and apply date overrides before weekend/base rules. Thursday–Saturday is the implemented weekend rule. Confirmed totals are retained, not retrospectively recalculated from later prices.

## Customer service requests

GET `/api/service-requests` lists the current customer's records; `?view=vendor` lists the authenticated owner's records. Responses include the paginated records and unread count. POST uses the same view selection. Customer `request` requires businessId, requestId, dates/times, guest/contact and kind-specific fields. The approved listing determines supported service type; food chooses order/seats; sea-route requests are excluded.

Success returns 200 `{booking}` in pending state. A retry with the same customer/requestId and same content returns the prior record; changed content conflicts. `read`, `confirm`, `decline`, `cancel` require bookingId and revision. Vendor confirmation requires `availabilityChecked:true`, a reply and an approved service; success returns `{saved:true}`. Read timestamps do not themselves increment revision. See [source](../../src/server/routes/service-requests.js) and [activity diagram](../05-Diagrams/D10-service-request-activity.md).

## Restaurant tables

GET `/api/table-reservations?view=restaurants` is public and returns `{restaurants}` grouped by vendor owner with optional booking configuration. Customer `view=availability` takes restaurantId (the vendor ID), date/start/end/quantity and returns `{tables,remaining}`. Customer `view=mine` returns a page; vendor `view=vendor` adds unread/config/restaurant.

Vendor POST `settings` sets count/opens/closes; `confirm`, `decline`, `read` act on scoped bookingId. Customer POST `reserve` includes restaurantId, requestId, selected `tables`, date/start/end and guest fields; the request is pending. Both participants can cancel according to state/time rules. Confirmed overlaps consume capacity; adjacent half-open time intervals do not overlap. Confirmation locks the shared configuration and rechecks labels/capacity inside a transaction. See [route](../../src/server/routes/table-reservations.js) and [D11](../05-Diagrams/D11-table-reservation-sequence.md).

Validation/state conflicts use 400/409; unauthenticated or wrong-role access uses 401/403. Unavailable or missing scoped resources use action-specific 404/409 responses. Consult the source rather than treating all failures as “not found.” No payment, automated refund or ticket issuance response exists in these contracts.
''')
w('02-Database-and-API/API/geography-environment-and-content-api.md','''# Geography, environment and content API

## Reviewed places

GET `/api/places` and `/api/pois` return the public reviewed-place contract; `places?id=...` returns public detail. Publication requires eligible approved/verified geography and approved linked business where applicable. This is distinct from local static map layers. Vendor GET `/api/vendor-places` returns `{records}` for owned business links; POST `submit`/`resubmit` validates category, geometry, source and ownership and returns `{record}`. Duplicate imported records may be claimed through guarded logic.

Admin GET `/api/admin-places` returns a filtered page for owner/reviewer. POST supports `create`, `update`, `approve`, `verify`, `reactivate`, `correct`, `reject`, `suspend`, `hide`; existing-record changes require revision. Editing resets review to pending. Imported origin alone is not verification. [places.js](../../src/server/places.js) defines bounded island coordinates, HTTPS sources, dates, duplicate rules and review evidence; [D12](../05-Diagrams/D12-place-import-and-review-activity.md) explains the lifecycle.

## Waste reports and public map

POST `/api/waste-reports` accepts category, reporterName, reporterContact, optional email, currentLocation or supported googleMapsUrl, and publicMapConsent. It returns 201 after validated pending intake. GET `/api/waste-map` returns generalized eligible groups, never precise reporter contacts. GET `/api/admin-waste-map` provides scoped precise records; `view=collectors` lists eligible collectors for authorized use. POST `approve` and `assign` are owner operations. Assigned collectors have scoped read access; there is no implemented completion/reward endpoint. See [wasteMap.js](../../src/server/wasteMap.js) and [F-14](../03-Feature-Guides/14-plasticloop.md).

## Historical photo publication

GET `/api/plasticloop-history` is anonymous and returns `{entries:[...]}` for published, nondeleted records sorted by year then displayOrder, limited to 30. Despite the internal name, this powers “Saint Martin through the years” on the homepage, not GIS historical-map imagery.

Owner GET `/api/admin-plasticloop-history` lists nondeleted entries. POST `create` takes year, optional acquisitionDate, displayOrder, title, description, source and canonical base64 data; it uploads to Cloudinary and creates a draft, returning 201 `{entry}`. POST `save`, `replace`, `publish`, `unpublish`, `delete` require id/revision. Replace also uploads a new image; successful changes return `{saved:true}`. Published slot conflicts and stale revisions return 409. Replaced/deleted assets are retired with cleanup retry metadata.

**Where an uploaded photo goes:** image bytes go to Cloudinary; URL, provider ID, caption/source/year/slot and publication state go to MongoDB `plasticLoopHistory`. Creating a draft does not show it publicly. After publication, the homepage fetches its URL and displays it chronologically in the carousel, with a six-second rotation when allowed. No client sign-in is required. The GIS comparison manifest is unaffected. See [F-16](../03-Feature-Guides/16-historical-photo-carousel.md).

## Travel notices

GET `/api/travel-notices` is anonymous and returns `{notices:[...]}`, newest updated first. Owner GET `/api/admin-travel-notices` lists nondeleted notices. POST `create` accepts title/body/source/optional sourceUrl and priority `information`, `important` or `urgent`; it returns 201 with the draft record directly. `save`, `publish`, `unpublish`, `delete` require id/revision and return `{saved:true}`. Draft creation is separate from publication. Saving an already-published notice updates public content; no expiry/scheduled-publish mechanism exists. [travel-notices.js](../../src/server/travel-notices.js) defines exact fields.

Illustrative draft shape (not submitted):

```json
{"action":"create","title":"Example visitor update","body":"Replace with verified notice details.","source":"Verified issuing authority","sourceUrl":"","priority":"information"}
```

## Arrival reporting

GET `/api/sea-route-visitors` returns reporting date, count, acceptingScans, nextUpdateAt and updatedAt. POST accepts direction incoming/outgoing (incoming default) and optional scanId. Incoming reporting is accepted from 06:00 until 18:00 Bangladesh time; the reporting date rolls over at the next 06:00. Outgoing events do not increase the count. ID deduplication applies only when supplied. The endpoint requires no operator login and is not ticketing or verified passenger accounting. See [D17](../05-Diagrams/D17-arrival-reporting-state-machine.md).

All live publication/upload/map/count operations above remain NOT RUN in this audit. Named mock/validation tests are linked from their feature chapters.
''')
w('02-Database-and-API/API/media-api-and-error-contracts.md','''# Media API and error contracts

## Generic registry versus role uploads

`/api/images` is a separate maintenance API. GET lists up to 100 nonarchived rows ordered by digest ID, with optional `after`; GET `?id=...` returns one. IDs/cursors must be 64 lowercase hexadecimal characters. POST uploads canonical base64 bytes and metadata; PATCH `?id=...` changes metadata; DELETE archives and returns 204. Mutations require `Authorization: Bearer <IMAGE_ADMIN_TOKEN>` with timing-safe hashed comparison. This token must remain server-side; an admin login cookie does not replace it.

Image bytes are limited to 3 MiB and recognized JPEG, PNG or WebP headers. Generic metadata uses bounded name/category/alt fields and a decorative-image exception for empty alt. Content digest IDs support registry deduplication. Archive removes the record from public lookup but is not CDN destruction. [images.js](../../src/server/images.js) and [images route](../../src/server/routes/images.js) are authoritative.

Customer/vendor/admin profile photos and vendor service galleries use role/ownership session checks in their own routes and role-specific Cloudinary folders. Vendor galleries cap at ten photos. Historical carousel uploads use the owner history handler and maintain history-specific metadata/cleanup. The generic registry is not the authoritative table for every role-specific asset.

## Shared endpoint response behavior

| Status | Meaning and example |
| --- | --- |
| 200 / 201 | Successful read/update or creation, with route-specific JSON envelope |
| 204 | Logout or generic-image archive; no response JSON |
| 400 | Invalid input, unknown action, malformed ID or date |
| 401 | Authentication absent/invalid, or maintenance token missing |
| 403 | Wrong role/access, disabled account, ownership permission denial or explicit cross-origin write |
| 404 | Missing resource or unsupported dispatcher route where implemented |
| 405 | Unsupported HTTP method; Allow header identifies supported methods |
| 409 | Stale revision, duplicate request reference, unavailable state/capacity or publication slot conflict |
| 413 | Local adapter body exceeds 4.5 MiB |
| 415 | JSON content type required |
| 429 | Authentication attempt limit exceeded |
| 502 / 503 | Typed media provider failures where propagated / unavailable configuration or shared unexpected-error fallback |

Most route handlers use [endpoint](../../src/server/http.js), return `{error: "message"}` for controlled failures, and set Cache-Control no-store and Vary Cookie. Explicit cross-origin POSTs are denied; callers without Origin are still possible. JSON POST bodies must be objects, not arrays. Domain guards still determine authorization.

The generic images handler does not use that wrapper: 405/415 can have empty bodies; unexpected failures return 503 image-service-unavailable; no shared Vary/origin behavior should be inferred. Browser clients must handle both JSON error and empty responses. Cloudinary helper errors do not mean every outer handler preserves the same status; read the specific route's catch path.

No provider credentials or sample production URLs are disclosed. Live uploads, replacement cleanup and CDN response latency are NOT RUN; [manual plan](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md) defines future evidence.
''')
print('Generated database and API chapters')
