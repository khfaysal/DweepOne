raise SystemExit("Historical authoring script: do not regenerate the simplified handbook from the old audit model.")
"""Generate source-reviewed feature chapters and requirement metadata."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[3]
M=json.loads((ROOT/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').read_text())
X={}
def add(n,roles,requirement,pre,post,workflow,logic,validation,authorization,errors,database,diagrams,manual):
    X[f'F-{n:02}']=dict(roles=roles,requirement=requirement,pre=pre,post=post,workflow=workflow,logic=logic,validation=validation,authorization=authorization,errors=errors,database=database,diagrams=diagrams,manual=manual)
add(1,'Anonymous visitors and signed-in users',
'Provide public navigation to supported island services and information, with a usable static hero when video motion is unavailable.',
'A supported browser loads the client build; remote media access is optional for the static fallback.',
'A service/page is selected without creating a booking or changing server data.',
['Open the client homepage and pass the arrival presentation.', 'Choose a service card, Explorer, bookings, PlasticLoop or Travel Notice.', 'For video motion, the component selects desktop/mobile media and handles pause, visibility and preference changes.'],
'Client route state uses the URL hash and component state. Hero media is a generated cinemagraph, not a live camera. A card navigates to a feature; it does not itself confirm an order.',
'Only recognized routes/category IDs select supported views. Motion eligibility checks reduced-motion, Save-Data and reported slow connection types; image fallback remains available.',
'Public navigation is ungated. Account-only actions enforce their own backend role checks after navigation.',
'Video delivery errors retain the image. Autoplay rejection exposes a play control. Catalog/API errors belong to their destination components.',
'No direct homepage writes. Visitor count and published content components read their respective APIs.',
['D01','D02','D15'],'MAN-01')
add(2,'Customer, vendor, super_admin and unauthenticated registrants',
'Authenticate eligible accounts using panel-scoped opaque sessions and deny unauthorized or expired-session access.',
'For live registration/login, MongoDB and required indexes/transaction support are available. Public registration is customer/vendor only.',
'Login returns a public user plus cookie; logout revokes that panel session. Registration creates an account but does not itself sign in.',
['Choose the appropriate panel and submit email/password.', 'Normalize email, enforce attempt limits, locate the account and verify scrypt hash.', 'Check panel-role compatibility; store a session-token hash and issue the cookie.', 'For protected calls, validate session expiry/account epoch and then the domain permission.'],
'Identity storage separates the global users email registry from clients/vendors/superAdmins. Legacy account reads remain possible without automatic migration. Disable/enable increments epoch to invalidate prior sessions.',
'Name 1–100 trimmed characters; normalized email up to 254 with format check. New customer passwords 12–128 characters; vendor/admin 8–32. Attempt windows are 15 minutes, with IP and applicable email limits.',
'X-Dweep-Panel selects client/vendor/super-admin session namespace. requireRole rejects missing or wrong-role users; individual handlers add access/ownership rules.',
'400 malformed input or role, 401 credentials/session, 403 wrong panel or disabled account, 409 duplicate email, 429 attempts. Unexpected failures use the shared 503 response.',
'users plus one role collection are created transactionally. sessions stores hashed tokens, userId, panel, epoch and expiresAt; authAttempts uses expiration indexes.',
['D03','D04','D07'],'MAN-02')
add(3,'Customer and new client; staff panels are rejected',
'Offer optional Google client sign-in with nonce verification and explicit authenticated linking to an existing client account.',
'GOOGLE_CLIENT_ID is configured; Google browser identity service and server token verification are available. Linking requires a current customer session.',
'A valid new/existing Google identity resolves to a client; sign-in issues a DweepOne session. Linking records an association without silently merging unrelated accounts.',
['Request a sign-in/link challenge and receive its browser-bound nonce.', 'Obtain a Google ID token containing that nonce.', 'Verify token signature/audience/issuer/expiration/email and consume the matching challenge.', 'Resolve an existing subject, explicitly link the matching client, or create a new client in a transaction.'],
'An email collision without an existing subject link returns a conflict. This prevents trusting email similarity as permission to attach identities. No application OAuth client secret or authorization-code exchange is implemented.',
'Credential length at most 16000; nonce is 64 hexadecimal characters. Verified email, accepted issuer, matching audience and unexpired exp are checked. Challenge lifetime is ten minutes.',
'Only the customer panel/account path is accepted; link mode additionally binds the challenge to the signed-in client and requires matching email.',
'503 when unconfigured, 401 invalid/replayed challenge or credential, 403 unavailable client/wrong link account, 409 existing account/link conflict.',
'googleLoginChallenges TTL records; googleIdentities keyed by Google subject with unique userId. Client identity/link creation uses a transaction; ordinary sessions are reused afterward.',
['D04','D08'],'MAN-03')
add(4,'Customer, vendor and super admin editing their own supported profile fields',
'Provide role-specific profile display/editing and validated profile photos without allowing profile payloads to change permissions or credentials.',
'The correct role is signed in; Cloudinary is configured for photo uploads.',
'Allowed display fields or photo metadata are saved for the same account. Role, access and password are not editable through profile payloads.',
['Open the account/vendor/admin profile screen.', 'Edit the fields supported for that role or choose/crop a profile image.', 'Submit to the role-specific profile endpoint; reload the saved profile.'],
'Vendor profile defaults feed a copied application snapshot, not a live replacement of every business. Customer profile support centers on the account photo; it is not a general unrestricted account editor.',
'Admin name ≤100, title ≤100, contact ≤150, bio ≤1000. Vendor fields use the shared profileFields limits, category/type membership and email/website checks. Photo bytes must be supported PNG/JPEG/WebP and ≤3 MiB.',
'Profile handlers use authenticated account ID and role. Whitelisting drops attempted access/status changes.',
'400 invalid fields/images; 401/403 role boundaries; upload configuration/provider errors remain explicit and do not expose signed credentials.',
'Updates role-specific account documents through updateAccount; photo metadata references Cloudinary role/entity folders. Vendor applications may embed vendorProfile snapshots.',
['D02','D04','D06'],'MAN-04')
add(5,'Vendor applicants; super admin owner/reviewer',
'Accept owned service applications and support guarded administrative review, correction, resubmission and suspension.',
'Vendor account exists; reviewer has the businesses grant. Source listing data must be supplied by the owner.',
'The business enters the selected valid state, with review feedback/history where applicable and an incremented revision.',
['Vendor creates a hotel, restaurant or other supported service application.', 'Admin reviews the business and its submitted details/inventory.', 'Admin approves, rejects, requests corrections or suspends under allowed transitions.', 'Vendor corrects/resubmits a returned or rejected application; public catalogs select approved listings.'],
'Current ordinary edit retains status, whereas resubmit explicitly returns eligible records to pending. Delete is soft and checks selected current/future confirmed commitments. Approval does not certify real-world safety or operating status.',
'Category/type-specific choices, business name ≤120, bio ≤1500, location ≤200, contact ≤150. Review revisions must be nonnegative safe integers. Correction requires area ≤200, note ≤1000 and suggestion ≤1000.',
'Vendors operate only on ownerId-matching businesses. Owner/reviewer grant controls administrative business review. Client-supplied owner/status is not accepted during creation.',
'400 invalid categories/fields, 404 missing owned record, 409 stale revision, forbidden transition or unresolved commitments; 403 missing grant.',
'businesses stores status/revision/reviewHistory; inventory may be soft-deleted with a business. Admin decisions write adminAuditLogs transactionally.',
['D03','D09'],'MAN-05')
add(6,'Anonymous visitor, customer and listing-owning vendor',
'Expose approved service listings in five public catalog families with supported contact, photo and map actions.',
'The catalog API is available and vendors have approved records with valid category values.',
'The visitor sees matching listings and may start a separate authenticated request workflow.',
['Select Stay, Food, Rides, Sea experiences or SeaRoute.', 'Load the corresponding public businesses view and category-filtered cards.', 'Inspect available owner photos, location/contact details and related menu/service items.', 'Use the supported request action or external map/contact link.'],
'Public queries filter approved status and recognized category identifiers. Food listings preserve restaurant identity separately from dish titles; custom food labels are supported. SeaRoute deliberately omits contact from its public projection.',
'Listing categories are validated on write. Map coordinates require a valid latitude/longitude pair; photo galleries resolve actual URL metadata and fall back when absent.',
'GET catalog views are public; general vendor business GET/POST remain protected. A visible card does not authorize a private booking.',
'Empty categories and unavailable API states are shown in the UI. Invalid private IDs and wrong roles are rejected server-side. Missing photos are labeled rather than invented.',
'Reads businesses and, for supported catalog types, available nondeleted inventory. Browser navigation performs no commerce write.',
['D02','D03','D06'],'MAN-06')
add(7,'Vendor operating an owned business; administrators reviewing operational booking history',
'Manage typed inventory, date-sensitive prices and capacity-checked vendor-entered reservations.',
'The vendor owns the business. New operational reservations require approved status; some maintenance actions allow additional states as coded.',
'Inventory/date changes preserve checked commitments, or a confirmed operational booking stores its calculated total and occupied days.',
['Choose an owned business and inventory kind.', 'Set base/weekend prices, capacity, available status and optional per-date rules.', 'Inspect availability and submit a vendor-entered guest reservation with a request reference.', 'The transaction locks the business, checks capacity across days/slots and stores a confirmed booking or a conflict.'],
'Room pricing uses Thursday–Saturday weekend prices with explicit date overrides taking precedence. Checkout day is excluded. Persisted totals remain snapshots after future price changes. Menus are not reservable inventory.',
'Prices 0–1,000,000 with two-decimal precision; non-menu capacity 1–10000; valid seating HH:MM slots; room stays 1–90 nights; quantity 1–10000. Date override capacity can be zero.',
'ownedBusiness/manageBusiness scope by authenticated vendor. Item IDs must belong to that business. The main admin booking directory has separate read grants.',
'400 bad inventory type/range; 404 missing item; 409 insufficient capacity, changed business or incompatible future commitments.',
'Writes businesses revision within transaction plus inventory or bookings; bookings hold days/slot/quantity/total/requestId. Cancellation changes confirmed to cancelled.',
['D04','D09','D11'],'MAN-07')
add(8,'Authenticated customer and the actual listing owner',
'Create idempotent service requests and allow only authorized participants to view and transition them.',
'Approved supported stay/food/ride/sea listing; customer session; future requested start.',
'A pending request or authorized status transition is saved with appropriate inbox unread/read state.',
['Customer chooses a supported listing and submits dates, guest/contact and service-specific details.', 'Server derives owner/type, validates idempotency and inserts pending status.', 'Vendor reads its inbox and confirms with availability acknowledgement/reply or declines.', 'Customer reads the reply or cancels an eligible request.'],
'Food kinds are order/seats; other request kinds derive from the business. Confirmation is a manual owner commitment and does not decrement the operational inventory collection. Terminal requests cannot reopen.',
'Future start within 180 days; stay 1–90 nights; applicable end time after start same day; quantity/guests 1–1000; guest ≤100, contact ≤150, optional message ≤1500 and ride pickup ≤200. UUID-shaped requestId and safe revision required.',
'Customer and vendor lists scope customerId/ownerId. Only owning vendor may confirm/decline; eligible cancellation is scoped to the participating caller.',
'400 invalid fields/availability acknowledgement; 401/403 session/role; 409 changed/unavailable service, mismatched replay or disallowed transition.',
'serviceRequests has unique customerId+requestId and inbox indexes. Creation/confirmation locks the business in a transaction; status changes increment revision.',
['D04','D10'],'MAN-08')
add(9,'Customer and vendor with an approved restaurant',
'Provide table availability and pending table requests with atomic owner confirmation and conflict checks.',
'An approved restaurant exists and its vendor configures table count/hours; customer signs in to request tables.',
'A pending request is created; owner confirmation succeeds only when selected tables remain available, otherwise a conflict is returned.',
['Browse the public restaurant directory and choose a date/time interval.', 'Check available labels and choose distinct tables.', 'Submit the pending request with guest details/requestId.', 'Owner confirms or declines with a reply; confirmation rechecks table capacity under the shared config lock.'],
'All restaurant/dish posts belonging to one vendor share one table pool. Confirmed half-open intervals hold capacity; adjacent intervals do not overlap. Pending requests do not hold confirmed capacity. Legacy unlabeled reservations still consume available capacity.',
'At least 30 minutes, future within 180 days, opening/closing on the same day, table count/quantity 1–1000 and unique recognized labels. Config changes cannot invalidate existing future confirmed reservations.',
'Public directory GET is anonymous; availability and own history require customer role; settings/decisions require owner-scoped vendor role.',
'400 malformed interval/labels; 404 unavailable restaurant; 409 missing config, conflicting table/hour settings or stale/started booking; 401 for protected anonymous calls.',
'restaurantTables uses vendor ID as _id. tableReservations holds ownerId/customerId, labels, interval and pending/confirmed/declined/cancelled status; customerId+requestId is unique.',
['D04','D11'],'MAN-09')
add(10,'Super admin owner, reviewer, support and collector access levels',
'Provide access-specific administrative views, teammate creation and account status management with selected audit records.',
'Authenticated super_admin account; the specific route view/action is granted to its access level.',
'Authorized records are listed or administrative state changes persist; protected writes produce audit entries where implemented.',
['Sign in to the admin panel and load the permitted navigation.', 'Review directories, profiles, operational reservations or audit history according to access.', 'Owner creates reviewer/support/collector teammates or enables/disables eligible accounts.', 'Review the corresponding recorded action and refresh state.'],
'Owner has broad governance; reviewer businesses/activity; support accounts/reservations; collector overview plus assigned-waste APIs. Account status changes bump epoch. The operational reservation directory reads bookings, not a combined service/table-request collection.',
'Search strings ≤100 are regex-escaped; account IDs must be 24 hex characters. Teammate access is limited to reviewer/support/collector; admin password policy applies. Review/action fields have domain limits.',
'Grants are checked server-side, not only hidden in navigation. Owner cannot use the disable route to change arbitrary owner-admin targets outside its allowed target filter.',
'403 missing grant, 400 malformed choice/ID, 409 ineligible or changed account/application. General service failures use 503.',
'Aggregates businesses; reads unioned role account records, bookings and adminAuditLogs; teammate/status/review operations use transactions and selected audit inserts.',
['D03','D04','D09'],'MAN-10')
add(11,'Anonymous visitors and all signed-in roles',
'Provide an interactive island map with labeled data sources, searchable locations and recoverable provider failures.',
'Browser supports the viewer; bundled data are served. Enhanced providers require configured access; reviewed API places require MongoDB.',
'The user can inspect supported layers and location details with their source/verification status visible.',
['Open Island Explorer and complete or skip the arrival camera flight.', 'Inspect imagery/terrain/provider status and toggle geographic layers.', 'Search or filter place categories, then select a marker/list item.', 'Read available details and use only supported safe actions.'],
'Camera extents are viewing bounds, not surveyed coastlines. Local OSM context and reviewed API locations retain different verification labels. Marker resources and cancelled loads are cleaned up to avoid stale map state.',
'GeoJSON and coordinates are validated; frontend location contract limits the island area to longitude 92.30–92.35 and latitude 20.56–20.65. Verified records require source/date evidence; action URLs are constrained.',
'Public map access needs no login. Submission/moderation happens through separate protected place APIs.',
'Partial dataset/provider failures retain available categories/fallback imagery. Invalid geographic records are rejected rather than silently presented as verified.',
'Reads static GeoJSON and public places/POIs; no map manipulation writes geography to MongoDB.',
['D01','D02','D16'],'MAN-11')
add(12,'Visitors choosing building/provider layers; maintainers configuring reviewed model assets',
'Visualize building context with explicit height provenance and safe switching/cleanup of optional providers.',
'Valid local footprints exist; optional tiles/models require accessible assets, licensing and review metadata.',
'An enabled layer is visible or a fallback is retained; unloading does not leave duplicate/stale primitives.',
['Enable building display and inspect the source/height basis.', 'Load local extrusions or attempt an available provider.', 'Optionally enable photorealistic mode; switch only after successful loading.', 'Disable or encounter a failure; restore base state and dispose resources.'],
'Fallback illustrative height is 3 m; the checked-in footprint snapshot has 1,245 features. Models must avoid overlapping replacement areas. Tile visibility alone cannot prove textured island coverage.',
'Height provenance distinguishes surveyed/verified/OSM/floor estimates/unknown. Model URI/coordinates/placement, license/review and exclusion bounds are validated; path traversal and duplicate IDs are rejected.',
'Public viewing is read-only. Provider tokens are browser-visible asset credentials, not user login authorization. No public model-authoring endpoint was found.',
'Asset failure/cancellation restores the earlier map; late asynchronous results are discarded or destroyed. Missing approved models do not justify invented landmarks.',
'Primarily browser Cesium resources and static configuration; no building-edit database operation.',
['D16'],'MAN-12')
add(13,'Vendor owners; super admin owner/reviewer; public map readers; import operator',
'Import or submit places as unverified records, require review before public verification and preserve provenance/ownership.',
'Attributed input data or an owned approved business; reviewer access for approval; valid island geometry.',
'A draft/pending/approved record is saved according to the action; only verified approved places with eligible linked businesses enter the public projection.',
['Import attributed OSM features in dry-run/apply workflow or submit a vendor location.', 'Check source IDs and nearby normalized names for duplicates; claim only an eligible unclaimed imported record.', 'Review coordinates, source, category and relevant operator evidence.', 'Approve with verification note/accuracy label, or return/reject/hide/suspend.'],
'Importer refresh protects claimed/reviewed records. Review and linked business approval are independent gates. Public queries deduplicate and cap returned locations; data presence alone is not endorsement.',
'GeoJSON Point [longitude,latitude] inside island bounds; source name ≤120, HTTPS source/date, name ≤120, description ≤1500, position note ≤300; up to 4 credited images and 10 restrictions. Scuba requires linked business and operator/eligibility evidence.',
'Vendor must own an approved category-compatible business. Owner/reviewer may moderate; revisions and status guards protect concurrent review.',
'400 geometry/source/category errors; 403 permission; 409 duplicate, stale revision or unavailable review transition; 404 unavailable public details.',
'places has geospatial/status indexes and partial unique business/source IDs. Review actions use transactions with adminAuditLogs; public reads join/filter approved businesses.',
['D05','D12','D16'],'MAN-13')
add(14,'Anonymous reporter; super admin owner; assigned collector; public map reader',
'Accept waste reports, restrict precise information and publish only eligible generalized groups after owner review.',
'Reporter provides usable GPS or supported Maps link and contact; public grouping additionally needs coordinates/consent/review.',
'A pending private report exists; assignment grants scoped collector access, and approved eligible groups may appear publicly.',
['Choose category and supply contact plus GPS or Maps link; optionally consent to public grouping.', 'Submit the pending report.', 'Owner inspects details, assigns an active collector and approves an eligible coordinate report.', 'Public API groups approved eligible reports; assigned collectors inspect precise data.'],
'Public cells are approximately 1 km; groups below 3 are suppressed. Density requires at least 30 eligible reports in 5 visible groups. Link-only locations can support private follow-up but cannot imply coordinate eligibility.',
'Known waste categories; name ≤100; phone text ≤40 with 6–20 digits and permitted punctuation; optional email ≤254; GPS coordinate/accuracy checks; safe supported Maps links; consent only effective with geometry.',
'Intake is public. Precise reads require owner or collector; collectors are filtered by assignedCollectorId. Only owner approves/assigns.',
'400 bad contact/location or nonconsented approval; 403 role; 404 missing pending report/collector; 409 race on approval. Public response marks truncation if source cap is exceeded.',
'wasteReports holds private reporter fields, geometry/link, pending/review state and optional collector. Public projection reads only fields needed for aggregation and omits contacts.',
['D05','D06','D13'],'MAN-14')
add(15,'Public visitors needing contact information; data maintainers',
'Display dated SOS directory information and reuse previously validated cached data when network access fails.',
'First successful load or a valid prior cache; current contact correctness requires separate review.',
'User receives available contacts/facilities with verification/cache context or a clear unavailable state.',
['Open Island SOS from the Explorer.', 'Load static directory and reviewed emergency facilities independently.', 'Validate responses and cache successful data.', 'On failure/offline, reuse valid cached information; optionally cache the already-loaded application shell.'],
'One source can remain available when the other fails. Local caching is not live emergency monitoring. Contacts are directory data; no help dispatch, guaranteed rescue or automatic location sharing is implemented.',
'Directory version/date, unique IDs, short phone strings, source labels/HTTPS URLs. Facility list is limited and accepts only verified emergency locations with the frontend location contract.',
'Public read-only access. Facility approval belongs to the place-review workflow, not to directory visitors.',
'Invalid fresh/cache data is rejected; absent valid cache and failed sources produce an unavailable message. Service-worker registration failure is tolerated.',
'Static sos/directory.json, public places read, localStorage contact/facility cache and optional service-worker Cache Storage. No SOS dispatch record is written.',
['D01','D06','D16'],'MAN-15')
add(16,'Super admin owner; anonymous and signed-in visitors',
'Let owners upload historical photos as drafts and publish a chronological public carousel with controllable automatic rotation.',
'Owner session and configured MongoDB/Cloudinary for uploads; administrator supplies sourced photos rather than fabricated history.',
'Draft remains excluded from public selection until published; public slides are ordered by year/slot and rotate when eligible.',
['Open Admin Home → Add carousel photos or Island history.', 'Choose image, year, title, caption, source, optional exact date and slot; upload draft.', 'Review and publish; later edit/replace/unpublish/delete using the latest revision.', 'Visitors load the archive; slides advance every six seconds, with pause/manual controls and motion/accessibility gates.'],
'Thirty published slots are supported, unique among published records. Slots order photos within the same year. Public selection excludes deleted/unpublished records. Draft exclusion is not authenticated CDN privacy.',
'Year 1850–current UTC year; slot integer 1–30; optional real photo date must match year and not be future. Title ≤120, description ≤1200, source ≤300. JPEG/PNG/WebP and ≤3 MiB.',
'Owner-only management endpoint; public GET is anonymous. Revision checks reject stale edits; published-slot collisions return conflict.',
'400 invalid metadata/bytes, 401/403 management auth, 409 stale/slot conflict. Upload/DB failures and retired asset cleanup need separate handling. UI distinguishes loading/empty/error/image failure.',
'plasticLoopHistory metadata plus Cloudinary IDs/URLs. Create uploads then inserts draft; replacement/deletion attempts old asset cleanup and retains retry metadata when needed.',
['D05','D14'],'MAN-16')
add(17,'Super admin owner; every visitor',
'Publish sourced travel notices for anonymous public viewing, with safe editing and explicit draft/public states.',
'Owner account for management; database available; notice content must be supplied and checked by the publisher.',
'A validated draft or revision-guarded update is saved; only published nondeleted notices appear publicly.',
['Open Travel Notice in admin navigation.', 'Create title, priority, details and source; optionally add a source link.', 'Publish after review; edit/unpublish/delete as needed.', 'Public board fetches newest updates, refreshes periodically/on focus and supports manual refresh.'],
'Allowed priorities are information/important/urgent. Saving a published notice updates public content immediately; there is no separate scheduled publish/expiry workflow.',
'Title ≤160, body ≤5000, source ≤300; source URL optional HTTP(S), ≤2000 and without embedded credentials. Mutation IDs/revisions are validated.',
'Only owner-level super_admin manages notices. Public GET requires no login; browser origin checks apply to shared POST wrapper.',
'400 invalid content/action, 401/403 unauthorized management, 409 stale/missing current revision; public UI distinguishes an empty board from a failed fetch.',
'travelNotices includes publication/deletion flags, timestamps and revision. Public query projects display fields and sorts updatedAt then _id descending.',
['D05','D14'],'MAN-17')
add(18,'Anonymous scanner/visitor; system maintainer',
'Count eligible incoming submissions within the daily reporting window and display saved totals without representing them as verified tickets.',
'Counter database is available; accepted scan occurs during the server-defined Bangladesh-time window.',
'Incoming accepted submission increments the date count, or ignored/duplicate/outside-hours response returns the current total.',
['Generate/open the incoming arrival QR link or use the supported arrival action.', 'Validate direction and optional scan reference.', 'Calculate reporting day and accept only incoming open-window submissions.', 'Deduplicate a supplied ID, update the total and return next-update timing.'],
'Window is 06:00–18:00 Bangladesh time, with the saved total retained until the following 06:00. Rollover selects a new date key rather than deleting records. Scan-ID insertion and count increment are separate writes.',
'Direction incoming/outgoing; default incoming. Optional scanId is 8–80 alphanumeric/underscore/hyphen characters. Outgoing and outside-hours scans do not increment.',
'The endpoint is public and lacks operator, issued-ticket or identity authorization. Origin validation is not a replacement for these missing trust checks.',
'400 invalid payload/direction/reference. Duplicate IDs yield counted=false and duplicate=true. Storage failure can leave scan registration/count inconsistent because writes are not atomic.',
'seaRouteDailyCounts keyed by reporting date; seaRouteVisitorScans keyed by supplied scanId when present. No passenger identity, vessel manifest or return journey collection.',
['D05','D17'],'MAN-18')
add(19,'Public Explorer visitor; maintainers of reviewed historical datasets',
'Enable historical map comparison only when a minimum reviewed, aligned source dataset passes validation.',
'Three or more approved snapshots with matching geometry/dimensions/provenance; current checked-in manifest has none.',
'A ready comparison is returned for valid data, or an honest pending/invalid state prevents unsupported comparison.',
['Load history/manifest.json from the Explorer.', 'Filter approved snapshots and require at least three.', 'Validate matching bounds, CRS, dimensions, source/license/review and dates.', 'Display accepted snapshots in acquisition-date order, or show the pending/error state.'],
'This GIS comparison is independent of the owner-uploaded homepage carousel. Ordinary archival photographs do not satisfy alignment or support measured shoreline/plastic-causation conclusions.',
'Version 1; unique IDs; real dated acquisitions/reviews; HTTPS source; license/limitations; EPSG:4326 and aligned=true; identical dimensions/bounds inside the island area; constrained local image paths.',
'Public reading only. No admin publishing API for this manifest is established; maintainers curate source-controlled data.',
'Fewer than three reviewed snapshots yields pending, while malformed approved inputs throw validation errors. Current ready-state demonstration is BLOCKED by absent reviewed data.',
'Static history manifest and associated local images; no use of plasticLoopHistory collection.',
['D16'],'MAN-19')
add(20,'Authenticated profile/listing/content owners; separate image-maintenance token holder',
'Store validated media through configured Cloudinary integration and support bounded image-registry maintenance without exposing credentials.',
'Cloudinary server credentials; owning role/session or registry token as appropriate; valid supported file bytes.',
'Uploaded asset metadata is associated with its target, or registry metadata/archive state is changed under its own contract.',
['Select a role-specific upload action or authorized image-registry maintenance operation.', 'Validate metadata/base64/size/type; compute content digest where used.', 'Upload to the appropriate folder, validate returned metadata and persist references.', 'Serve public CDN URLs; handle replacement/archive/delete behavior specific to the caller.'],
'Not every upload enters images: profiles/listings/history store references in their own records. Registry DELETE archives metadata and is not necessarily CDN deletion. Hero-video generation/upload is an offline maintenance script, not an in-browser editor.',
'Image bytes ≤3 MiB and recognized PNG/JPEG/WebP headers; canonical base64 where required. Registry name ≤100, category ≤80, altText ≤500; IDs are SHA-256-shaped 64 hex characters.',
'Profile/vendor/history uploads use role/ownership gates. Generic registry writes compare Authorization: Bearer IMAGE_ADMIN_TOKEN; GET reads nonarchived metadata publicly.',
'400 malformed media; registry 401 missing token and 405 method restrictions. Shared upload code distinguishes missing config, provider auth/capacity and other failure without logging raw signed errors.',
'Cloudinary bytes plus images or entity-specific metadata. Vendor galleries cap at ten photos; role/entity folders isolate names. Registry migration defaults to inventory/dry-run unless apply is requested.',
['D01','D05','D06','D14'],'MAN-20')

benefits = ['Clear service choices help a first-time visitor understand what the system offers before creating an account.', 'Panel-scoped sessions let the same deployment protect customer, provider and administrative operations independently.', 'Google identity offers an alternative client entry path while preserving control over existing-account linking.', 'Separate profile contracts give providers reusable application details without exposing staff fields to client edits.', 'Moderation separates a provider submission from a listing visitors can discover and request.', 'Approved category-specific catalogs help visitors compare relevant local offerings without browsing internal applications.', 'Inventory rules give providers a capacity and pricing record for their own operational reservations.', 'The request inbox makes the provider decision and reply visible to the customer without claiming automatic availability.', 'A shared owner-level table pool prevents dish listings from accidentally creating independent restaurant capacities.', 'Access-specific administrative views divide review, support, collection and owner duties.', 'Island navigation brings geographic context to services while keeping source and verification limits visible.', 'Building layers improve spatial orientation, but distinguishing illustrative heights from surveyed data prevents false precision.', 'The review workflow lets imported and provider-submitted places gain explicit provenance before public publication.', 'Private intake and generalized public reporting serve collection coordination without publishing individual reporter contacts.', 'Validated cached contacts can remain useful after a prior successful load when a visitor loses connectivity.', 'An owner-managed chronological archive gives visitors a visual account of island change using attributed photographs.', 'Anonymous access lets every visitor see published travel updates while owner-only controls govern editing.', 'A reporting-day counter communicates incoming submissions while its untrusted-input limitation remains explicit.', 'The comparison viewer is designed to compare aligned dated imagery; the missing reviewed dataset is a real acceptance prerequisite.', 'Separating CDN media bytes from database metadata supports reuse and delivery while making lifecycle responsibilities explicit.']
for f in M['features']:
    x=X[f['id']]; f.update(x); f['requirementId']='FR-'+f['id'][2:]; f['validationId']='VR-'+f['id'][2:]
    ds=[d for d in M['diagrams'] if d['slug'][:3] in x['diagrams']]
    cs=[c for c in M['cases'] if c['source'] in f['tests']]
    refs='\n'.join(f'- [{s}](../../{s})' for s in f['sources'])
    tests='\n'.join(f"| [{c['id']}](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#{c['id'].lower()}) | {c['name'].replace('|','/')} | {c['status']} |" for c in cs)
    content=f"""# {f['id']} — {f['title']}

## Summary, purpose and importance

{x['requirement']} {benefits[int(f['id'][2:])-1]}

**Implementation status:** {f['status']}.

**Roles:** {x['roles']}.

## Functional requirements

- [{f['requirementId']}](../90-Developer-Reference/Requirements/software-requirements-specification.md#{f['requirementId'].lower()}): {x['requirement']}
- Enforce the specific rules in [{f['validationId']}](../04-Validation-and-Security/input-validation-catalog.md#{f['validationId'].lower()}) and expose the failure states described below.

## Preconditions and postconditions

**Before:** {x['pre']}

**After:** {x['post']}

## Step-by-step workflow

"""+'\n'.join(f'{i}. {step}' for i,step in enumerate(x['workflow'],1))+f"""

## Business logic

{x['logic']}

## Input validation rules

{x['validation']}

## Authorization checks

{x['authorization']}

## Error handling

{x['errors']}

## Database and storage operations

{x['database']}

## Implementation references

{refs}

## Relevant diagrams

"""+'\n'.join(f"- [{d['title']}](../05-Diagrams/{d['slug']}.md) — includes the diagram's purpose, walkthrough, source and verification notes." for d in ds)+f"""

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
{tests}

[{x['manual']}](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#{x['manual'].lower()}) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

{f['limit']} {x['pre'] if f['id']=='F-19' else ''}

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
"""
    (ROOT/'03-Feature-Guides'/f['file']).write_text(content)
(ROOT/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').write_text(json.dumps(M,indent=2)+'\n')
print('Created 20 feature chapters')
