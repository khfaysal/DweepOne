# Software Requirements Specification for DweepOne

| Document item | Value |
| --- | --- |
| Version | 1.0 draft |
| Date | 25 November 2026 |
| Product | DweepOne / Smart Saint Martin |
| Scope | Tourism, bookings, island information, PlasticLoop, and ship passenger tracking prototype |
| Basis | Current repository and agreed feature designs in `docs/` |

This specification describes the intended product. **Current** means the feature exists in the repository; **Planned** means it is a requirement for future work. A current feature may still need configured services and field validation before deployment. The section order and individually numbered requirements follow a conventional SRS format informed by [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html); this draft does not claim formal certification against that standard.

## 1. Introduction

### 1.1 Purpose and scope

DweepOne shall help visitors explore Saint Martin's Island, find tourism services, make selected reservations, read travel and safety information, and report waste. Business owners shall manage their approved offerings; administrators shall review businesses and public information. Planned modules shall also compare historical island imagery and record ship boarding and return scans. The product is a prototype; real operator and government integrations require authorization.

### 1.2 Terms

| Term | Meaning |
| --- | --- |
| Customer | Visitor account using tourism services |
| Vendor | Owner of one or more submitted businesses |
| Collector | Staff member assigned a PlasticLoop cleanup task |
| Travel pass | Ticket credential issued by an authorized source for one passenger |
| Entry count | A count defined by its source and event, such as reserved, boarded, or confirmed arrival |
| Offline SOS | Previously cached emergency directory and safety guidance |

### 1.3 References

- `docs/project-map.md` describes the current code; `docs/accounts.md` and `docs/panels.md` describe existing operations.
- `client/frontend-documentation.md` describes the broader capstone proposal.
- `docs/ship-passenger-tracking.md` and `docs/plasticloop-geography.md` define the two later feature additions.
- The [22 October 2025 Saint Martin travel notification](https://www.dpp.gov.bd/upload_file/gazettes/59060_89585.pdf) requires a QR travel pass from a recognized portal and states an average of no more than 2,000 tourists per day. Applicable rules must be checked again before real operation.

## 2. Overall description

### 2.1 Product perspective

The current system has separate visitor, vendor, and administrator React/Vite panels. They use shared components and Node/Vercel API handlers backed by MongoDB; Cloudinary holds uploaded images. The planned scanner and collector functions may use additional role-specific views without changing that shared identity and API model.

### 2.2 User classes

| User | Main tasks |
| --- | --- |
| Visitor/customer | Browse, register, reserve eligible services, read notices/SOS, submit and track waste reports |
| Vendor | Apply for business approval, maintain owned listings and inventory, manage reservations |
| Administrator | Review businesses, manage access, moderate reports, publish notices/contacts and review audit history |
| Collector | View assigned reports and record cleanup progress |
| Boarding staff | Validate permitted passes and record outbound or return boarding |

### 2.3 Operating environment and constraints

The web UI shall work on modern desktop and mobile browsers. The current development environment uses Node 24, React/Vite, MongoDB and Cloudinary. A database supporting transactions is required for reservation and allocation checks. Separate panel origins may require separate sign-ins. Production functions need HTTPS and server-side credentials. The scanner cannot validate an external QR format or enforce an island-wide allocation without an authorized issuer and coverage of participating operators.

### 2.4 Exclusions

The initial prototype excludes production payments, official ticket issuance without authorization, emergency dispatch, survey-accurate 3D coverage, automatic waste classification, and claims that waste reports caused geographic change. Real-time ship tracking and automatic environmental monitoring are outside this scope.

## 3. External interface requirements

| ID | Requirement | Status |
| --- | --- | --- |
| IF-01 | The visitor interface shall provide navigation to services, account, travel information, PlasticLoop and SOS on desktop and mobile. | Partly current |
| IF-02 | The vendor and admin panels shall use authenticated HTTPS requests to shared API endpoints; the server shall enforce role and record ownership. | Current |
| IF-03 | A planned boarding interface shall use a camera or hardware QR reader and provide a manual code entry fallback for authorized staff. | Planned |
| IF-04 | An authorized ticket issuer interface shall supply verifiable pass and sailing data before real passenger scans are accepted. | Planned; external agreement required |
| IF-05 | The offline SOS interface shall read locally cached, previously verified records and show its last successful sync. | Planned |

## 4. Functional requirements

Each requirement is independently identifiable. `Must` identifies core scope; `Should` identifies a smaller supporting feature or a later enhancement.

| ID | Priority | Requirement | Status |
| --- | --- | --- | --- |
| FR-01 | Must | The system shall register customer and vendor accounts, authenticate them, and reject unauthorized role access. | Current |
| FR-02 | Must | A vendor shall submit multiple business applications; an administrator shall approve, request correction, reject, suspend or reactivate each application with an audit record. | Current |
| FR-03 | Must | An approved vendor shall manage owned inventory, availability, date-specific capacity/prices, photos and direct reservations. The system shall prevent confirmed reservations from exceeding capacity. | Current |
| FR-04 | Must | Visitors shall browse an island service directory and view the source or verification state of public listings. | partial: reviewed listing and source-label paths exist; live record count unavailable. |
| FR-05 | Must | Customers shall search available stays and eligible activities, create their own reservations and cancel them under the applicable policy. | planned: existing reservations are vendor-entered. |
| FR-06 | Must | Scuba bookings shall require a verified operator, displayed eligibility rules and provider review before confirmation. A booking shall not represent diving clearance. | planned: submission checks exist; no verified operator or customer booking flow. |
| FR-07 | Must | The island explorer shall show at least 10 curated points of interest, link to relevant listings and label model accuracy and data provenance. | blocked: map/review infrastructure exists; ten approved POIs are not demonstrated. |
| FR-08 | Must | A visitor shall submit a PlasticLoop report with photo, waste category, location and consent; the system shall issue a trackable report status. | planned: no submission or tracking workflow. |
| FR-09 | Must | An administrator shall moderate PlasticLoop reports and assign approved tasks; a collector shall record collection and completion with timestamps. | planned: no moderation or collector workflow. |
| FR-10 | Should | PlasticLoop shall let visitors compare at least three reviewed historical island snapshots, with source/date/resolution labels and an optional, separate, generalized waste-report layer. | partial: comparison and privacy gates exist; zero reviewed snapshots or approved report groups. |
| FR-11 | Should | Administrators shall publish travel notices with source, verification time and validity; expired notices shall not appear as current. | Planned |
| FR-12 | Should | Administrators shall maintain verified emergency contacts and guidance; visitors who previously loaded them shall be able to read the cached directory offline with last verification/sync dates. | partial: dated national contacts and offline cache exist; admin maintenance and reviewed island facilities are pending. |
| FR-13 | Must | For each authorized ship pass, boarding staff shall record outbound and return scans by direction and sailing; repeated scans shall not increase passenger counts. | Planned |
| FR-14 | Must | The passenger dashboard shall distinguish reserved passes, outbound boarded, confirmed arrivals if available, return boarded and unresolved passengers by local date and operator coverage. | Planned |
| FR-15 | Must | If authorized to control entry allocation, ticket reservation shall enforce the approved, versioned policy and vessel capacity atomically across participating operators. | Planned; external agreement required |
| FR-16 | Must | Administrators shall be able to reconcile missed scans, changed trips and disputed records with a reason and audit trail. | Planned |
| FR-17 | Should | Core navigation and essential safety information shall be available in Bengali and English. | Planned |

### Island Explorer evidence map (28 November 2026)

| Scope | Status | Evidence / gap |
| --- | --- | --- |
| FR-07 island frame, local context and source labels | verified | Automated checks cover both islands, GeoJSON validation, layer/marker behavior and production assets; map labels disclose accuracy limits. |
| FR-07 at least ten curated POIs | blocked | No approved seed; MongoDB DNS failure prevented a live count. The 28 OSM source facilities are unverified and excluded from public approved markers. |
| FR-07 listing links and model accuracy | partial | Approved business details and model provenance contracts exist; no approved production GLB or customer booking action is available. |
| FR-05/FR-06 customer/scuba booking | planned | Vendor-entered reservations exist, but customer creation and provider review remain absent. |
| FR-08/FR-09 report lifecycle | planned | Public generalized read and owner-only precise read are boundaries, not a report-to-close workflow. |
| FR-10 imagery comparison and waste display | partial | Three-image metadata gate and safe waste grouping exist; reviewed imagery and consented reports are absent. |
| FR-12/NFR-05 SOS offline contacts | partial | A prior production-preview offline reopen showed cached contacts; admin updates, island facilities and QR offline behavior are pending. |
| NFR-04 device accessibility and NFR-07 API p95 | unverified | Code and automated tests cover list fallback and controls; device/screen reader and defined load measurements were not run in Phase 9. |

## 5. Nonfunctional requirements

| ID | Requirement | Verification |
| --- | --- | --- |
| NFR-01 Security | Passwords shall be salted and hashed; session cookies shall be HttpOnly and protected in production; every protected API operation shall check role and ownership on the server. | Authentication and cross-role API tests |
| NFR-02 Integrity | Concurrent booking, allocation and QR-scan requests shall not create over-capacity confirmed reservations or duplicate boarding events. | Concurrent integration tests |
| NFR-03 Privacy | Public waste maps shall generalize precise locations; QR payloads shall not contain national ID, phone number or full passenger profile; personal records shall be visible only to authorized roles. | Permission and data-output review |
| NFR-04 Accessibility | Core tasks shall work with a keyboard and readable text alternatives; a list view shall remain available when 3D or map interaction is unavailable. | Manual keyboard and screen-reader checks |
| NFR-05 Offline use | After one successful load, the SOS directory shall open without network access and show its cached timestamp. An offline QR scan shall remain unverified until server synchronization. | Disconnect/reopen test |
| NFR-06 Provenance | Travel notices, emergency contacts and geography layers shall show source, relevant date and verification or uncertainty status. | UI/content inspection |
| NFR-07 Performance | Under a documented test workload, common API requests should achieve p95 latency below 800 ms; actual measured results shall be reported. | Defined load test |
| NFR-08 Reliability | A failed image request shall not hide the homepage's bundled hero/ferry assets. Failed external services shall show actionable errors rather than false success. | Fallback and failure-path checks |

## 6. Data requirements

The current database uses `users`, `sessions`, `authAttempts`, `businesses`, `inventory`, `bookings`, `adminAuditLogs`, and `images`. Planned functions will need waste reports/tasks, notices, emergency contacts, geography snapshots, sailings, travel passes, boarding events and entry policies. Each protected record shall carry ownership or role scope where applicable. Historical map records shall retain source and processing metadata. Boarding events and administrative corrections shall retain immutable audit information. Retention periods for personal, location and travel data require an operator-approved policy before production use.

## 7. Acceptance and change control

The MVP is accepted when the `Must` requirements selected for the release pass end-to-end tests, with no overbooked confirmed inventory or duplicate passenger boarding counts in concurrent tests. PlasticLoop acceptance requires a complete submit-to-close report history. Geography acceptance requires aligned, attributed snapshots without unsupported land-loss claims. SOS acceptance requires a successful offline reopen after a prior load. External ticketing and official quota claims require a signed integration and current policy confirmation.

The team shall track implementation against requirement IDs in `docs/work-tracker.md`. Changes to a requirement shall update its ID entry, status and acceptance test before the affected feature is marked complete.
