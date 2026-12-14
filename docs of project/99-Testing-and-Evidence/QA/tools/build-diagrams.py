raise SystemExit("Historical authoring script: do not regenerate the simplified handbook from the old audit model.")
"""Rebuild the approved, source-reviewed diagram chapters (documentation only)."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[3]
MODEL = json.loads((ROOT/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').read_text())
D=[]
def add(slug,title,intro,purpose,code,steps,importance,sources,verification,takeaway,features):
    D.append(dict(slug=slug,title=title,intro=intro,purpose=purpose,code=code,steps=steps,importance=importance,sources=sources,verification=verification,takeaway=takeaway,features=features))
add('D01-system-architecture','D01 — System architecture',
'DweepOne serves visitors, providers and administrators through three React applications sharing one API and persistence layer.',
'Identify where business rules execute and distinguish browser-to-CDN traffic from protected database operations.',
'''flowchart LR
  subgraph Browser[Browser applications]
    C[Client React panel]
    V[Vendor React panel]
    A[Super admin React panel]
  end
  C -->|JSON and panel cookie| API[Node API handlers]
  V -->|JSON and panel cookie| API
  A -->|JSON and panel cookie| API
  API --> DB[(MongoDB collections)]
  API -->|Image upload| CDN[Cloudinary]
  C -->|Media delivery| CDN
  V -->|Media delivery| CDN
  A -->|Media delivery| CDN
  C --> GIS[Cesium ion and OSM providers]
  C --> Local[Bundled geography and SOS data]
  C --> GISign[Google Identity Services]
  GISign -->|ID token via client| API
  API -->|Verify token| Google[Google token certificates]
''',
['React panels send same-origin API requests in the built deployment; the panel header selects the session context.', 'The server validates the caller and domain rules before reading or updating MongoDB.', 'Uploads go through server-side Cloudinary credentials; browsers subsequently load media from the CDN.', 'Explorer and SOS also use browser-loaded provider/static data; they do not route every map tile through MongoDB.'],
'Teachers can distinguish presentation, trusted application logic and external-service dependencies instead of treating every feature as a single page.',
['src/client/src/main.jsx','src/vendor/main.jsx','src/super-admin/main.jsx','src/server/database.js','src/server/images.js','src/server/google-auth.js'],
'The three-panel build and TC-123 routing check pass. Provider availability, database transactions and browser rendering are separate checks, not consequences of this build.',
'One shared backend supports three panels; media and mapping have additional delivery paths.', ['F-01','F-02','F-11','F-20'])
add('D02-frontend-components','D02 — Frontend component architecture',
'The application uses separate entry points and shared React modules rather than a single universal workspace.',
'Explain how routes, authentication screens and reusable domain components connect.',
'''flowchart TD
  Client[Client main.jsx] --> Hero[HeroScene and service dock]
  Client --> Catalog[Stay / Food / Ride / Sea / SeaRoute]
  Client --> Explorer[Lazy IslandExplorer]
  Client --> Content[Photo archive and TravelNotices]
  Client --> Account[Shared Account]
  Account --> Inbox[ServiceRequestInbox and restaurant history]
  Catalog --> Request[ServiceBooking]
  Explorer --> Cesium[CesiumViewer and LocationExplorer]
  Vendor[Vendor main.jsx] --> VP[VendorPanel]
  Admin[Admin main.jsx] --> AP[SuperAdminPanel]
  VP --> Account
  AP --> Account
  VP --> Workspace[Shared Workspace primitives]
  AP --> Workspace
  VP --> Operations[Inventory / Reservations / Tables / Places]
  AP --> Moderation[Reviews / Places / Waste / Photos / Notices]
''',
['Client hash changes select public pages or the customer Account route.', 'Catalog components reuse ServiceBooking for eligible request types; restaurant tables remain a distinct component.', 'Vendor and admin entry points wrap role-specific workspaces in the shared account gate.', 'The Explorer loads separately and manages Cesium objects through its specialized components.'],
'This explains reuse without falsely claiming React Router, Redux or a shared cross-panel browser session.',
['src/client/src/main.jsx','src/client/src/ServiceBooking.jsx','src/shared/panels/Account.jsx','src/shared/panels/Workspace.jsx','src/vendor/VendorPanel.jsx','src/super-admin/SuperAdminPanel.jsx'],
'TC-123 verifies built entry paths/assets. Component composition is source-reviewed; visual placement and keyboard behavior require MAN-01 and MAN-02.',
'Shared primitives reduce duplication while panels retain separate workflows.', ['F-01','F-04','F-06','F-10'])
add('D03-actors-and-use-cases','D03 — Actors and authorized use cases',
'This actor map shows what each role may attempt. It is a Mermaid flowchart approximation, not strict UML use-case notation.',
'Make authorization visible to reviewers, including anonymous write endpoints and staff access levels.',
'''flowchart LR
  subgraph System[DweepOne use cases]
    Public[Browse catalogs, maps, notices and archive]
    Intake[Submit waste or arrival count]
    Requests[Own service and table requests]
    Profile[Own client account]
    Own[Own business, inventory and requests]
    Review[Review businesses and places]
    Publish[Publish notices and historical photos]
    Team[Manage staff and account status]
    Lookup[Account and operational booking lookup]
    Waste[Review and assign waste reports]
    Assigned[Read assigned precise reports]
    Registry[Maintain image registry]
  end
  Guest[Anonymous visitor] --> Public
  Guest --> Intake[Submit waste or arrival count]
  Customer[Customer] --> Requests[Own service and table requests]
  Customer --> Profile[Own client account]
  Vendor[Vendor] --> Own[Own business, inventory and requests]
  Owner[Super admin owner] --> Review[Review businesses and places]
  Reviewer[Reviewer] --> Review
  Owner --> Publish[Publish notices and historical photos]
  Owner --> Team[Manage staff and account status]
  Support[Support] --> Lookup[Account and operational booking lookup]
  Owner --> Lookup
  Owner --> Waste[Review and assign waste reports]
  Collector[Collector] --> Assigned[Read assigned precise reports]
  Operator[Image-maintenance token holder] --> Registry[Maintain image registry]
''',
['Anonymous browsing requires no account; waste and counter submissions also lack a role gate.', 'Customer and vendor APIs scope data to the authenticated account.', 'Super-admin access levels restrict directories, review, team operations and waste visibility.', 'The standalone image-maintenance API uses a separate bearer secret, not the admin-panel cookie.'],
'It prevents confusing the super_admin role with unrestricted owner privileges and identifies a public counter trust limitation.',
['src/server/routes/admin.js','src/server/routes/service-requests.js','src/server/routes/table-reservations.js','src/server/wasteMap.js','src/server/routes/images.js','src/server/routes/sea-route-visitors.js'],
'Account boundary and request-method tests pass. Full role/data isolation against MongoDB remains NOT RUN; see the five integration cases in the test catalog.',
'Authorization depends on role, access level and ownership, with documented anonymous exceptions.', ['F-02','F-08','F-09','F-10','F-14','F-18'])
add('D04-identity-and-commerce-erd','D04 — Identity and commerce logical ERD',
'This logical document model separates identity storage from business and reservation records. Lines describe application references, not SQL foreign keys.',
'Prevent the three booking models and role-specific accounts from being collapsed into invented tables.',
'''erDiagram
  users ||--o| clients : role_record
  users ||--o| vendors : role_record
  users ||--o| superAdmins : role_record
  users ||--o{ sessions : userId
  clients ||--o| googleIdentities : userId
  clients |o--o{ googleLoginChallenges : optional_userId_string
  vendors ||--o{ businesses : ownerId
  businesses ||--o{ inventory : businessId
  businesses ||--o{ bookings : businessId
  inventory ||--o{ bookings : itemId
  businesses ||--o{ serviceRequests : businessId
  clients ||--o{ serviceRequests : customerId
  vendors ||--o{ serviceRequests : ownerId
  vendors ||--o| restaurantTables : owner_as_id
  vendors ||--o{ tableReservations : ownerId
  clients ||--o{ tableReservations : customerId
  users { ObjectId _id string email string role }
  clients { ObjectId _id string email string passwordHash }
  vendors { ObjectId _id object vendorProfile }
  superAdmins { ObjectId _id string access boolean disabled }
  sessions { string _id ObjectId userId string panel date expiresAt int epoch }
  googleIdentities { string _id ObjectId userId }
  googleLoginChallenges { string _id string userId boolean link date expiresAt }
  authAttempts { string _id int count date expiresAt }
  businesses { ObjectId _id ObjectId ownerId string status int revision }
  inventory { ObjectId _id ObjectId businessId string kind array dates }
  bookings { ObjectId _id ObjectId itemId string status number total }
  serviceRequests { ObjectId _id ObjectId customerId string requestId string status }
  restaurantTables { ObjectId _id int count string opens string closes }
  tableReservations { ObjectId _id ObjectId ownerId array tables string status }
''',
['The users registry preserves global email identity; a role-specific collection holds the detailed account. Legacy users records are still readable.', 'Session hashes refer to account IDs; Google subject links point only to clients. Challenges may have no client ID during initial sign-in.', 'A vendor owns businesses and inventory; operational bookings store item/day totals.', 'Client serviceRequests require owner decisions, while tableReservations use a vendor-level restaurantTables pool.'],
'The logical separation explains why an administrator reading bookings does not automatically see every serviceRequest or tableReservation.',
['src/server/account-storage.js','src/server/auth.js','src/server/google-auth.js','src/server/platform.js','src/server/service-requests.js','src/server/table-reservations.js'],
'Storage layout, request validation and pricing tests pass. The live identity split and transaction concurrency tests are NOT RUN. Account role siblings are mutually exclusive by application logic; optional passwordHash accommodates Google-created clients.',
'Different reservation collections implement different commitments and must be explained separately.', ['F-02','F-03','F-07','F-08','F-09'])
add('D05-geography-content-and-media-erd','D05 — Geography, content and media logical ERD',
'Content, geography, audit and reporting records extend the commerce model with nullable references and embedded provenance.',
'Show which records link to accounts and which are independent content or derived counters.',
'''erDiagram
  businesses |o--o| places : optional_businessId
  superAdmins |o--o{ places : verification_reviewedBy
  superAdmins |o--o{ wasteReports : assignedCollectorId_string
  superAdmins ||--o{ adminAuditLogs : actorId
  places { ObjectId _id ObjectId businessId object geometry object source object verification string status }
  wasteReports { ObjectId _id string assignedCollectorId object geometry string reporterContact boolean publicMapConsent object review }
  adminAuditLogs { ObjectId _id ObjectId actorId string action string subject string note }
  plasticLoopHistory { ObjectId _id int year int displayOrder string url string cloudinaryPublicId boolean published int revision }
  travelNotices { ObjectId _id string priority string sourceUrl boolean published int revision }
  images { string _id string url string cloudinaryPublicId boolean archived }
  seaRouteDailyCounts { string _id int count date updatedAt }
  seaRouteVisitorScans { string _id string date string direction date createdAt }
''',
['A place may be an independent reviewed OSM location or link to an approved business; embedded verification records reviewer provenance.', 'Waste reports retain private contact/geometry and an optional assigned collector string ID.', 'Audit rows record actors and descriptive subjects; a subject is not an enforced foreign key.', 'History, notices and generic images are separate collections. Counters and scans share a reporting-date value, not a transactional foreign-key constraint.'],
'It avoids implying that every upload belongs to the generic images registry or that generalized waste points expose original report coordinates.',
['src/server/places.js','src/server/wasteMap.js','src/server/plasticloop-history.js','src/server/travel-notices.js','src/server/images.js','src/server/sea-route-visitors.js','src/server/platform.js'],
'Public projection, content validation, aggregation and counter tests pass. Collection contents and orphan/reference cleanup were not inspected on a live database.',
'Metadata links, embedded provenance and public projections are distinct from media bytes and private locations.', ['F-13','F-14','F-16','F-17','F-18','F-20'])
add('D06-data-flow-and-trust-boundaries','D06 — Logical data flow and trust boundaries',
'This level-1 logical DFD uses labeled Mermaid processes and stores rather than formal Yourdon symbols.',
'Explain where untrusted browser input becomes validated data and how private records become public responses.',
'''flowchart LR
  E1[Visitor or signed-in browser] -->|JSON, cookies, uploads| P1[P1: Method, body and origin checks]
  P1 --> P2[P2: Session, role and ownership checks]
  P1 -->|Explicit public routes| P3[P3: Domain validation]
  P2 --> P3
  P3 -->|Validated mutations| D1[(D1: MongoDB)]
  P3 -->|Image bytes| P4[P4: Media upload]
  P4 --> D2[(D2: Cloudinary assets)]
  P4 -->|Metadata| D1
  D1 --> P5[P5: Public projection or private scope]
  P5 -->|Filtered JSON| E1
  D2 -->|Public CDN media URL| E1
  E2[Maintenance token holder] --> P6[P6: Separate image registry authorization]
  P6 --> D1
  P6 --> P4
''',
['POST input receives method/content-type/origin checks in the common endpoint wrapper.', 'Protected paths then resolve a session and apply role/ownership constraints; anonymous routes still need domain validation.', 'Image bytes are validated before upload; MongoDB stores metadata/references.', 'Public output removes private fields or aggregates eligible data; private output scopes records by authenticated identity.'],
'Trust-boundary reasoning explains why a valid session alone cannot authorize another vendor’s record and why public waste data needs a different projection.',
['src/server/http.js','src/server/auth.js','src/server/routes/service-requests.js','src/server/wasteMap.js','src/server/routes/images.js'],
'Unauthorized/malformed request tests pass. Origin checks are a browser-write defense, not caller identity, and the image registry has a separate authorization contract.',
'Validation, authorization and publication filtering are separate controls.', ['F-02','F-08','F-14','F-20'])
add('D07-password-login-and-session-sequence','D07 — Password login and session validation',
'Ordinary authentication uses server-stored opaque sessions scoped to each panel.',
'Explain the credential-to-cookie lifecycle without mislabeling the app as JWT-based authentication.',
'''sequenceDiagram
  actor U as Account holder
  participant UI as Account form
  participant API as Auth API
  participant DB as MongoDB
  U->>UI: Email and password
  UI->>API: POST login and X-Dweep-Panel
  API->>DB: Rate counters and normalized-email lookup
  API->>API: Scrypt compare, disabled check, panel-role check
  alt Invalid credentials or wrong panel
    API-->>UI: 401 or 403
  else Allowed
    API->>DB: Revoke session identified by panel cookie, store new token hash
    API-->>UI: Public user and HttpOnly cookie
  end
  UI->>API: Later protected request with cookie
  API->>DB: Session expiry and account epoch lookup
  API-->>UI: Scoped data or authorization error
  U->>UI: Sign out
  UI->>API: POST logout
  API->>DB: Delete panel session
  API-->>UI: Expired cookie and 204
''',
['Login normalizes email and applies shared attempt limits before credential verification.', 'Password hashes are derived with scrypt and checked using timing-safe comparison.', 'The response contains a public user and cookie; only the token hash is stored in sessions.', 'Every protected request checks expiration, panel, disabled state and epoch. Logout revokes only the requested panel session.'],
'Teachers can trace both authentication and subsequent authorization rather than assuming login permanently trusts the browser.',
['src/server/auth.js','src/server/routes/auth.js','src/shared/panels/Account.jsx','src/shared/password-policy.js'],
'Password bounds, panel isolation and unauthenticated boundary tests pass. Full MongoDB session revocation/expiry integration is NOT RUN. Registration creates an account and does not itself issue this login cookie.',
'The server revalidates identity on protected requests; panel cookies isolate workspaces.', ['F-02'])
add('D08-google-login-and-linking-sequence','D08 — Google client sign-in and explicit linking',
'Google supplies an ID token; DweepOne verifies it and creates its own session.',
'Show browser nonce binding and why matching email alone cannot silently attach a Google identity to an existing account.',
'''sequenceDiagram
  participant UI as Client browser
  participant G as Google Identity Services
  participant API as Google auth handler
  participant DB as MongoDB
  UI->>API: POST google-challenge, optional link=true
  API->>DB: Save nonce hash, mode, expiry and optional client ID
  API-->>UI: Nonce and challenge cookie
  UI->>G: Request credential with nonce
  G-->>UI: Signed ID token
  UI->>API: POST google or google-link with credential
  API->>API: Verify signature, audience, issuer, email and nonce
  API->>DB: Consume matching unexpired challenge
  alt Explicit linking with customer session
    API->>DB: Check same account email, insert subject link
  else Existing subject link
    API->>DB: Resolve active client
  else New subject with existing email account
    API-->>UI: 409, require explicit linking
  else New client
    API->>DB: Transaction: identity, client and Google link
  end
  API-->>UI: On success return user and issue panel session
''',
['Challenge creation records sign-in versus link mode, optional user identity and a ten-minute expiry.', 'The server validates the signed credential against the configured audience and browser challenge.', 'A one-use matching challenge is consumed before account resolution.', 'Explicit linking requires an authenticated customer with the same email; existing password/staff accounts are not silently merged.'],
'This makes account-takeover defenses and the optional client-only integration understandable.',
['src/server/google-auth.js','src/shared/panels/GoogleSignIn.jsx','src/server/account-storage.js'],
'Google verification/configuration tests pass with controlled credentials/mocks. Database linking integration and an actual Google browser sign-in are NOT RUN. The conflict branch terminates without a new session.',
'Google identity verification and DweepOne account ownership are both required.', ['F-03'])
add('D09-business-review-state-machine','D09 — Business review lifecycle',
'Business status controls public discovery and new operational work.',
'Explain review feedback, resubmission and suspension without implying that every edit automatically triggers a new review.',
'''stateDiagram-v2
  [*] --> pending: vendor application
  pending --> approved: owner or reviewer approves
  pending --> rejected: reject with reason
  pending --> changes_requested: correction details
  approved --> changes_requested: request improvements
  changes_requested --> pending: vendor resubmits
  rejected --> pending: vendor resubmits
  approved --> suspended: suspend with reason
  suspended --> approved: reactivate
  pending --> deleted: vendor deletion guard
  approved --> deleted: vendor deletion guard
  rejected --> deleted: vendor deletion guard
  changes_requested --> deleted: vendor deletion guard
  suspended --> deleted: vendor deletion guard
  deleted --> [*]
''',
['Applications start pending with vendor ownership fixed by the server.', 'Owner/reviewer decisions require valid current status and revision; correction includes area and suggestion.', 'Vendors resubmit only returned or rejected applications. Ordinary edit retains the current status in the business route.', 'Deletion checks selected current/future confirmed bookings/requests and soft-deletes the listing and inventory.'],
'The lifecycle explains why a public approved listing disappears after suspension and why current implementation should not be described as universal reapproval-on-edit.',
['src/server/routes/businesses.js','src/server/routes/admin.js','src/server/platform.js','src/vendor/VendorPanel.jsx'],
'Application-field tests pass; database moderation/operational integration is NOT RUN. Admin review writes use optimistic revision filters and transactional audit logging.',
'Explicit review transitions govern publication; ordinary edits have different rules.', ['F-05','F-10'])
add('D10-service-request-activity','D10 — Client service request activity',
'A service request asks an owner to confirm a stay, food, ride or sea experience; it is not an immediate inventory reservation.',
'Trace how server-derived ownership, validation and owner decisions prevent the browser from choosing its own confirmation status.',
'''flowchart TD
  A[Browse approved listing] --> B{Customer session?}
  B -->|No| Login[Sign in]
  Login --> B
  B -->|Yes| C[Enter future date, guest details and request]
  C --> D{Valid fields and idempotency key?}
  D -->|No| Error[400 or 409; correct or refresh]
  D -->|Yes| E[Lock approved business; derive owner and service type]
  E --> F[Create pending serviceRequest or replay same request]
  F --> G[Owning vendor inbox]
  G --> H{Owner decision}
  H -->|Confirm with availability check and reply| I[confirmed]
  H -->|Decline with reply| J[declined]
  F --> K[cancelled]
  I -->|Cancel before start| K
  I --> L[Customer sees reply and updated state]
  J --> L
  K --> L
''',
['A signed-in customer supplies dates/details; the backend derives business ownership and supported request kind.', 'An approved-business write serializes creation with listing changes; the customer/request ID pair guards replays.', 'Only the owning vendor may confirm/decline. Confirmation requires a future start, approved service and availabilityChecked=true.', 'Cancellation and decision transitions increment revisions and update inbox read timestamps.'],
'The distinction between a request and guaranteed capacity is essential when demonstrating booking behavior to a teacher.',
['src/client/src/ServiceBooking.jsx','src/shared/ServiceRequestInbox.jsx','src/server/service-requests.js','src/server/routes/service-requests.js'],
'Request field/state/auth tests pass. DB concurrency/ownership integration is NOT RUN. Pending cancellation and confirmed cancellation-before-start are supported; terminal requests cannot reopen.',
'An owner reply converts an inquiry into a confirmed request, without automated inventory allocation.', ['F-08'])
add('D11-table-reservation-sequence','D11 — Restaurant table request and confirmation',
'Table requests use concrete labels and a shared restaurant-owner table pool.',
'Explain why availability is rechecked when confirming and why pending requests do not reserve confirmed capacity.',
'''sequenceDiagram
  actor C as Customer
  participant API as Table API
  participant DB as MongoDB
  actor V as Restaurant owner
  C->>API: GET availability with date and interval
  API->>DB: Read owner config and confirmed overlaps
  API-->>C: Available table labels
  C->>API: POST reserve with labels and requestId
  API->>DB: Transaction: lock config and approved restaurant
  API->>DB: Validate replay and current confirmed occupancy
  API->>DB: Insert pending reservation
  API-->>C: Pending request
  V->>API: POST confirm with reply
  API->>DB: Transaction: lock config and approved restaurant
  API->>DB: Recheck selected tables and time window
  alt Capacity still available
    API->>DB: Mark confirmed
    API-->>V: Saved
  else Table conflict or invalid time
    API-->>V: 409 or validation error
  end
  C->>API: GET own reservations
  API-->>C: Current status and owner reply
''',
['Public restaurant listings group approved dishes by vendor; authenticated availability checks use that owner ID.', 'A request validates selected labels, hours, interval and idempotency, then stores pending status.', 'Owner confirmation rechecks the same pool inside a transaction; two conflicting pending requests cannot both be assumed confirmed.', 'Cancellation releases confirmed occupancy; configuration changes must preserve existing future commitments.'],
'Transaction and capacity reasoning can be evaluated independently of the visual table selector.',
['src/client/src/RestaurantReservations.jsx','src/vendor/TableReservations.jsx','src/server/table-reservations.js','src/server/routes/table-reservations.js'],
'Time, overlap, labels and legacy-capacity tests pass. The atomic/scoped MongoDB integration case is NOT RUN. Adjacent half-open intervals do not overlap.',
'Final capacity is established at confirmation, not merely at request creation.', ['F-09'])
add('D12-place-import-and-review-activity','D12 — Place import, ownership and review',
'Unverified OSM records and vendor submissions converge on a reviewed public-place workflow.',
'Demonstrate that importing geographic data is not the same as approving a real service.',
'''flowchart TD
  O[Attributed OSM GeoJSON] --> Validate[Validate IDs, dates and island geometry]
  Validate --> I[Imported unverified record]
  I --> Edit[Admin edits or prepares pending review]
  V[Vendor with approved business] --> Claim{Existing nearby imported place?}
  Claim -->|Yes and unclaimed| Pending[Claim as pending]
  Claim -->|No| Pending
  Edit --> Pending
  Pending --> R{Owner or reviewer verifies source and position?}
  R -->|Correction or rejection| Return[Feedback; no public publication]
  R -->|Verified and linked business approved| P[Approved place]
  P --> Query[Public projection and deduplication]
  Query --> Map[Explorer list and markers]
  P -->|Hide or suspend| Hidden[Not publicly returned]
''',
['The importer validates attributed source IDs and preserves already reviewed/claimed edits rather than overwriting them.', 'A vendor must own an approved matching business to submit or claim a location.', 'A reviewer validates evidence, geometry and optional scuba conditions; imported records need preparation for the review state.', 'Only publishable approved places and approved linked businesses reach the public map, with duplicates filtered.'],
'It separates a map label from evidence-backed public business publication.',
['src/server/poiImport.js','src/server/places.js','src/server/routes/vendor-places.js','src/server/routes/admin-places.js','src/client/src/explorer/locationData.js'],
'Duplicate/claim/import/public-projection tests pass with controlled data. No live import or real-world position verification was performed.',
'Provenance and moderation, not import presence, determine public verification.', ['F-13'])
add('D13-waste-privacy-and-assignment-flow','D13 — Waste reporting, assignment and public privacy',
'PlasticLoop stores precise reports for review but publishes only generalized eligible groups.',
'Explain contact/location privacy and distinguish implemented assignment from an unimplemented complete collection workflow.',
'''flowchart TD
  Visitor[Visitor supplies contact and GPS or Maps link] --> Valid[Validate category, contact and location]
  Valid --> Private[(Pending waste report with private details)]
  Private --> Owner[Owner review]
  Owner --> Assign[Assign active collector]
  Assign --> Collector[Assigned collector reads precise location]
  Owner --> Gate{Consent and in-bounds coordinates?}
  Gate -->|No| NoMap[Keep out of public map]
  Gate -->|Yes| Approved[Approved report]
  Approved --> Group[Group by approx. 1 km cell, category and status]
  Group --> Min{At least 3 reports in group?}
  Min -->|No| Suppress[Suppress sparse group]
  Min -->|Yes| Public[Generalized marker without contacts]
  Public --> Density{30 reports and 5 visible groups?}
  Density -->|Yes| Heat[Enable density view]
  Density -->|No| Markers[Markers only]
''',
['Intake accepts GPS or supported Maps links and retains reporter contact details privately.', 'Owner assignment grants a collector access only to assigned reports.', 'Owner public approval requires consent, category validity and island coordinates.', 'Public grouping suppresses sparse cells; density has a higher threshold. No collection-completion step is invented in this flow.'],
'Teachers can inspect a concrete privacy mechanism rather than a generic claim that all location data is public or anonymous.',
['src/client/src/WasteReportForm.jsx','src/server/wasteMap.js','src/server/routes/admin-waste-map.js','src/client/src/explorer/WasteMapLayer.jsx'],
'Consent, minimum-group, density and collector-scope tests pass. Deployment abuse resistance and actual collection operations remain unverified.',
'Public maps show safe aggregates; assigned operational users see precise reports.', ['F-14'])
add('D14-content-publication-sequence','D14 — Photo and travel-notice publication',
'Both content types have owner-controlled draft/public states, but only photo history uploads binary media.',
'Explain what visitors can see after publication and preserve the differing upload and text-validation paths.',
'''sequenceDiagram
  actor O as Super admin owner
  participant API as Content handler
  participant CDN as Cloudinary
  participant DB as MongoDB
  actor P as Public visitor
  O->>API: Create draft
  API->>API: Verify owner and validate fields
  alt Historical photo
    API->>CDN: Upload validated image
    CDN-->>API: Asset URL and metadata
    API->>DB: Insert unpublished photo record
  else Travel notice
    API->>DB: Insert unpublished text record
  end
  API-->>O: Draft saved
  O->>API: Publish with current revision
  API->>DB: Guard revision, set published true
  API-->>O: Saved or conflict
  P->>API: Anonymous GET published content
  API->>DB: Filter published and not deleted
  API-->>P: Public display fields
  O->>API: Unpublish or delete with revision
  API->>DB: Remove from published selection
''',
['Owner authorization precedes database content management.', 'Photo creation validates bytes and metadata, uploads to Cloudinary and inserts a draft; notices insert validated text directly.', 'Publication uses optimistic revisions; photo slots also have a published-only uniqueness constraint.', 'Anonymous reads return public fields. Unpublish removes the record from selection; photo deletion additionally attempts asset cleanup.'],
'It clarifies that upload alone does not publish a carousel slide and that CDN URL access is not equivalent to a private authenticated asset.',
['src/server/routes/admin-plasticloop-history.js','src/server/plasticloop-history.js','src/server/routes/admin-travel-notices.js','src/server/travel-notices.js'],
'History validation/query and mocked notice lifecycle tests pass. Live media upload/publication and browser rotation are NOT RUN. Text notices and photo records do not share identical schema or cleanup behavior.',
'Publication is an explicit owner decision after draft creation.', ['F-16','F-17'])
add('D15-build-and-deployment-architecture','D15 — Local development and built deployment',
'One repository builds three web entry points with shared server handlers.',
'Map local ports and production path rewrites to avoid describing each logical endpoint as a separate service.',
'''flowchart TB
  Source[React sources and shared modules] --> Build[Vite build-panels.js]
  Build --> Dist[dist: client root, vendor and admin assets]
  Dist --> Hosting[Configured Vercel static hosting]
  Hosting --> Entry[12 API entry files]
  Entry --> Route[19 logical route handlers via dispatchers]
  Route --> DB[(MongoDB)]
  Route --> CDN[Cloudinary]
  subgraph Local[Local development alternative]
    Ports[Client 5173 / vendor 5174 / admin 5175] --> Adapter[Vite local-api adapter]
    Adapter --> Route
  end
  Config[vercel.json rewrites] --> Hosting
  Config --> Entry
''',
['The build script compiles the client first, then vendor and admin into subdirectories.', 'Built links use same-origin panel paths; local panel configurations use separate ports.', 'Rewrite aliases route notices, PlasticLoop and service requests through existing API dispatchers.', 'Both development and deployment execute the same domain handlers; the local server is an adapter, not the production architecture.'],
'This gives teachers reproducible entry points and a realistic deployment topology without asserting that a successful build deployed anything.',
['scripts/build-panels.js','scripts/panel-config.js','scripts/local-api.js','vercel.json','api/admin.js','api/plasticloop.js','api/table-reservations.js'],
'Production build and TC-123 pass locally. The routing-budget test checks the configured 12-entry grouping. Live deployment, secrets configuration and provider connectivity were not tested.',
'Three frontend builds and multiplexed API entry points share one application backend.', ['F-01','F-10','F-20'])
add('D16-map-provider-and-data-fallback-flow','D16 — Explorer providers, data and fallback',
'The Explorer combines optional remote providers with local geographic layers and reviewed locations.',
'Explain failure recovery and why provider success does not prove geographic coverage or field accuracy.',
'''flowchart TD
  Start[Open Island Explorer] --> Base[Create viewer and arrival camera]
  Base --> Token{Configured ion access?}
  Token -->|Yes| Remote[Attempt imagery and terrain]
  Token -->|No or provider failure| Local[OSM or bundled fallback and ellipsoid]
  Remote --> Layers[Load local coastlines, paths and buildings]
  Local --> Layers
  Layers --> Places[Reviewed API locations plus labeled local POI context]
  Layers --> Optional{Enable optional photorealistic mode?}
  Optional -->|Yes| Load[Load tiles without losing base view]
  Load -->|Ready and current request| Show[Show tiles; hide replaced base]
  Load -->|Error or cancelled| Restore[Restore previous base and clean resources]
  Show -->|Disable or later failure| Restore
  Places --> Filter[Search, categories, markers and details]
''',
['Base layers and camera are initialized before optional enhanced providers.', 'Imagery/terrain failures retain or restore an available map rather than asserting provider coverage.', 'Local OSM data is labeled separately from reviewed API places.', 'Optional tiles/models use cancellation and disposal guards; enabling a feature late must not resurrect an unloaded layer.'],
'This links resilience tests to user-visible behavior and preserves the distinction between appearance and verified geospatial truth.',
['src/client/src/explorer/CesiumViewer.jsx','src/client/src/explorer/photorealisticMode.js','src/client/src/explorer/buildingLayers.js','src/client/src/explorer/locationData.js'],
'Provider fallback, cancellation, building unload and location contract tests pass using controlled viewers. Actual WebGL performance and provider coverage are NOT RUN.',
'Fallback keeps exploration usable without promoting unverified data or coverage.', ['F-11','F-12','F-13'])
add('D17-arrival-reporting-state-machine','D17 — Daily arrival reporting window',
'The counter uses a reporting day beginning at 06:00 Bangladesh time, not midnight.',
'Explain scan acceptance, retained totals and the next reporting day without calling counts verified passengers.',
'''stateDiagram-v2
  [*] --> Open: reporting day reaches 06:00
  Open --> Open: incoming valid new scan increments
  Open --> Open: outgoing or duplicate does not increment
  Open --> Retained: clock reaches 18:00
  Retained --> Retained: scans do not increment
  Retained --> Open: next 06:00 selects new date key
  note right of Open
    Optional scan ID deduplicates submissions.
    No authenticated ticket or vessel check.
  end note
  note right of Retained
    Previous reporting day total remains visible.
    Existing database records are not deleted.
  end note
''',
['The reporting date is computed by shifting the Dhaka date boundary to 06:00.', 'Incoming scans during the open window increment the current date document; a supplied duplicate scan ID is ignored.', 'At 18:00 incoming scans stop incrementing, but the saved total is still returned.', 'Next 06:00 queries use a new date key. This is logical rollover, not a scheduled deletion/reset job.'],
'It prevents teachers interpreting midnight as reset or QR generation as operator-backed passenger identity verification.',
['src/server/sea-route-visitors.js','src/server/routes/sea-route-visitors.js','src/client/src/SeaRoutePage.jsx','src/client/src/useVisitorCount.js'],
'QR matrices, duplicate/outgoing scans and 06:00/18:00 boundaries pass controlled tests. The two collection writes are not one transaction, and public POST lacks operator authorization; those limits remain proposed issues.',
'Time-gated counts describe accepted submissions, not verified unique travelers.', ['F-18'])

for d in D:
    refs='\n'.join(f'- [{p}](../../{p})' for p in d['sources'])
    features=[f for f in MODEL['features'] if f['id'] in d['features']]
    cases=[c for c in MODEL['cases'] if any(c['source'] in f['tests'] for f in features)]
    evidence=', '.join(f"[{c['id']}](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#{c['id'].lower()})" for c in cases[:6])
    featurelinks=', '.join(f"[{f['id']}](../03-Feature-Guides/{f['file']})" for f in features)
    content=f"""# {d['title']}

## A. Diagram Title

{d['title']}.

## B. Brief Introduction

{d['intro']}

## C. Purpose of the Diagram

{d['purpose']}

## D. Diagram

```mermaid
{d['code'].strip()}
```

## E. How the Diagram Works

"""+'\n'.join(f'{i}. {s}' for i,s in enumerate(d['steps'],1))+f"""

## F. Importance to This Project

{d['importance']}

## G. Relationship to the Actual Implementation

{refs}

Related features: {featurelinks}.

## H. Validation and Verification

{d['verification']}

Related named checks: {evidence}. See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

{d['takeaway']}
"""
    (ROOT/'05-Diagrams'/f"{d['slug']}.md").write_text(content)
MODEL['diagrams']=[{k:v for k,v in d.items() if k in ['slug','title','features','sources']} for d in D]
(ROOT/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').write_text(json.dumps(MODEL,indent=2)+'\n')
print(f'Created {len(D)} explained diagrams')
