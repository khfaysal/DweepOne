raise SystemExit("Historical authoring script: do not regenerate the simplified handbook from the old audit model.")
from pathlib import Path
import json
R=Path(__file__).resolve().parents[3]
M=json.loads((R/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').read_text())
F=M['features']; C=M['cases']; D=M['diagrams']
def write(path,text):
 (R/path).write_text(text.strip()+'\n')
def src(p): return f'[{p}](../../{p})'
def feat(f): return f"[{f['id']} — {f['title']}](../03-Feature-Guides/{f['file']})"
def diag(f): return ', '.join(f"[{d['slug'].split('-')[0]}](../05-Diagrams/{d['slug']}.md)" for d in D if d['slug'].split('-')[0] in f['diagrams'])
def tests(f): return [c for c in C if c['source'] in f['tests']]
def tc(c): return f"[{c['id']}](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#{c['id'].lower()})"
write('01-Project-Overview/purpose-scope-and-stakeholders.md','''# Purpose, scope and stakeholders

DweepOne brings visitor information, local service discovery, vendor operations and administration into one Saint Martin island application. Visitors can browse services, explore the island, read travel notices, view historical photos and submit waste reports. Customers can send service requests and request restaurant tables. Vendors maintain profiles, applications and inventory and respond to customers. Administrative access is divided into owner, reviewer, support and collector responsibilities.

The code demonstrates a coordination platform: a pending request is not a confirmed booking, a map point is not automatically verified geography, and a report is not proof of completed collection. These distinctions are central to evaluating the system fairly.

| Stakeholder | Need addressed | Actual boundary |
| --- | --- | --- |
| Visitor | Public information and local discovery | No account needed for notices or published history |
| Customer | Communicate service needs and track decisions | Manual provider confirmation; no payment processing |
| Vendor | Publish approved offerings and manage requests | Ownership and business approval restrict actions |
| Owner administrator | Govern accounts, content and reporting | Owner-only features are distinct from general admin login |
| Reviewer | Review businesses and geography | Does not inherit owner content/team permissions |
| Support | View supported account/reservation directories | Reservation directory covers operational bookings |
| Collector | View assigned waste reports | No implemented collection-completion workflow |
| Teacher/developer | Evaluate design, evidence and limitations | Local tests do not prove live deployment success |

The current scope includes 20 documented features. It excludes payment settlement, ticket issuance, guaranteed passenger counting, emergency dispatch and field-survey certification. No demand survey, measured tourism impact or commercial SLA was supplied; motivation above is inferred from implemented workflows rather than claimed user research.

Start with the [feature inventory](../99-Testing-and-Evidence/Planning-Archive/02-Feature-Inventory.md), then the [actor diagram](../05-Diagrams/D03-actors-and-use-cases.md). The historical-photo feature and historical GIS comparison are separate: the first accepts admin photos; the second needs aligned, reviewed map imagery and currently lacks that dataset.
''')
write('01-Project-Overview/technology-stack-and-rationale.md','''# Technology stack and source-based rationale

The following explains architectural fit observed in the code, not undocumented original author intent. Version ranges are declarations in [package.json](../../package.json); the lockfile resolves installs. Several frontend dependencies use `latest`, so a future install must not be assumed identical to this audit.

| Technology | Use in this repository | Fit and tradeoff |
| --- | --- | --- |
| React and React DOM | Three entry applications and shared components | Reuses account/workspace UI; local state requires explicit synchronization |
| Vite and React plugin | Development servers and production panel builds | Same source can run at local ports and built paths; route adapter needs testing |
| JavaScript / Node.js ES modules | Domain validation and HTTP handlers | Shared language across frontend/backend; runtime validation remains essential |
| MongoDB driver `^6.22.0` | Collections, indexes, sessions and transactions | Flexible embedded profiles/history; relationships are enforced in code, not foreign keys |
| Cesium `^1.147.0` | Globe, terrain, building and island data layers | Rich 3D interaction; provider configuration, loading cost and data provenance matter |
| Cloudinary SDK `^2.11.0` | Media uploads and CDN URLs | Separates media bytes from DB metadata; database and CDN are not one atomic transaction |
| google-auth-library `^11.3.4` | Verify Google ID tokens | Server checks identity claims; deployment credentials and browser origins still need live verification |
| Node test runner | Unit, route/mock, fixture and opt-in integration checks | No additional testing framework dependency; passing mocks do not prove network integration |
| Vercel-compatible API functions | Deployment entry points and rewrites | Multiplexes logical routes into 12 entry files in this snapshot |

There is no Express server, Mongoose model layer, Redux store or general frontend router dependency in the inspected package. Browser hash state and React state choose views; a local adapter invokes the same Node handlers used by API entry files.

See [application structure](../02-Database-and-API/Architecture/application-structure.md), [deployment diagram](../05-Diagrams/D15-build-and-deployment-architecture.md) and the [recorded build](../99-Testing-and-Evidence/Planning-Archive/evidence/production-build.txt). The build passed; provider availability and page performance were not measured by that build.
''')
write('01-Project-Overview/terminology-and-status.md','''# Terminology and evidence status

| Term | Meaning in this documentation |
| --- | --- |
| Client panel | Public visitor interface plus signed-in customer workflows |
| Vendor / owner of a business | Provider account; distinct from the super-admin owner |
| Super admin | Account role `super_admin`, refined by `owner`, `reviewer`, `support` or `collector` access |
| Operational booking | Vendor-managed record in `bookings`, linked to inventory |
| Service request | Customer record in `serviceRequests`; owner manually acknowledges availability |
| Table reservation | `tableReservations` record sharing the vendor's `restaurantTables` pool |
| Published photo history | Homepage carousel stored in `plasticLoopHistory`; internal legacy name retained |
| Historical GIS comparison | Reviewed, aligned map snapshots; currently empty manifest |
| Verified place | Place satisfying review/publication rules; not a blanket guarantee of all map accuracy |
| Arrival count | API-reported incoming count; not authenticated ticket or passenger evidence |

Implementation and verification are separate dimensions. **Implemented** means the source contains the workflow. **Partially implemented** means a meaningful requested end-to-end capability is incomplete. **Planned** means a recommendation, not shipped behavior. **Unverified** means an operational or data claim lacks evidence. Qualifiers in the inventory identify configuration and dataset dependencies.

**PASS** means the named executed check passed; **FAIL** means an executed check failed; **NOT RUN** means no execution evidence exists (including skipped integration tests); **BLOCKED** means a specific missing prerequisite prevents a proposed check. These are never interchangeable with implementation status.

IDs: `F-01`–`F-20` features, `FR-01`–`FR-20` current functional requirements, `FR-21`–`FR-24` proposed additions, `NFR-01`–`NFR-10` quality requirements, `VR-01`–`VR-20` validation groups, `D01`–`D17` diagrams, `TC-001`–`TC-123` existing checks, `MAN-01`–`MAN-20` proposed manual cases, and `ISS-01` onward local issue drafts.

Evidence is pinned to commit `6fcffe6085d65be37264d572ea2608a310d0faae`, reviewed 12 December 2026 (Asia/Dhaka). Future source changes require rechecking affected claims and traceability. No secret values or production records are part of this pack.
''')
srs=['# Software requirements specification','''## Scope and system boundary

This SRS describes the current source, with future proposals separated below. The three browser panels use shared Node handlers, MongoDB persistence and optional external identity/media/map services. Actors and permissions are in [D03](../05-Diagrams/D03-actors-and-use-cases.md); deployment is in [D15](../05-Diagrams/D15-build-and-deployment-architecture.md).

Assumptions: a supported browser, configured database for persisted workflows, transaction-capable MongoDB for transaction paths, and configured external services where used. These are operating prerequisites, not evidence that a particular deployment meets them. Public read access does not confer management permission. Date/time rules are domain-specific; booking windows use Bangladesh time while photo year validation uses UTC.

Each current requirement below records observable behavior, acceptance boundary and evidence link. The [traceability matrix](requirements-traceability-matrix.md) carries code, diagram, validation and named tests. Quality requirements are in [NFR evidence](nonfunctional-requirements-and-evidence.md).''']
for f in F:
 srs += [f"## {f['requirementId']}",f"**{f['title']}.** {f['requirement']}\n\n**Implementation:** {f['status']}. **Actors:** {f['roles']}.\n\n**Acceptance:** {f['post']}\n\n**Boundary:** {f['limit']}\n\n**Details:** {feat(f)}; [validation](../04-Validation-and-Security/input-validation-catalog.md#{f['validationId'].lower()}); [manual acceptance](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#{f['manual'].lower()})."]
proposals=[('FR-21','Trusted arrival reporting','Require an authorized reporting identity and atomic deduplication/count update before describing incoming counts as trusted operational figures.','FR-18'),('FR-22','Waste collection completion','Define collector completion evidence, owner review, status transitions and privacy rules before adding fulfillment claims.','FR-14'),('FR-23','Reviewed historical map dataset','Supply at least three licensed, reviewed and aligned imagery snapshots satisfying the existing manifest contract.','FR-19'),('FR-24','Reservation directory completeness','Define an admin view that clearly identifies all three reservation models without merging incompatible capacity or status rules.','FR-07, FR-08, FR-09')]
for rid,title,body,related in proposals: srs += [f'## {rid}',f'**Planned — {title}.** {body}\n\nRelated current requirements: {related}. No implementation or passing acceptance result is claimed. See [proposed issues](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md).']
write('90-Developer-Reference/Requirements/software-requirements-specification.md','\n\n'.join(srs))
rows=['# Requirements traceability matrix','The matrix links current source behavior to evidence, not blanket end-to-end certification. A PASS applies only to the linked named check. Five skipped integration checks remain NOT RUN. Planned requirements have no implementation evidence.','| Requirement / status | Feature | Source | Diagram | Validation | Existing test cases / observed | Remaining acceptance |','| --- | --- | --- | --- | --- | --- | --- |']
for f in F:
 cases=tests(f); results=', '.join(tc(c)+': '+c['status'] for c in cases) or 'No dedicated automated case'
 rows.append(f"| [{f['requirementId']}](software-requirements-specification.md#{f['requirementId'].lower()}) — {f['status']} | {feat(f)} | {'; '.join(src(s) for s in f['sources'])} | {diag(f)} | [{f['validationId']}](../04-Validation-and-Security/input-validation-catalog.md#{f['validationId'].lower()}) | {results} | [{f['manual']}](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#{f['manual'].lower()}); {f['limit']} |")
for rid,title,body,related in proposals: rows.append(f'| [{rid}](software-requirements-specification.md#{rid.lower()}) — Planned | {title}; relates to {related} | Not implemented as proposed | See related feature diagrams | Acceptance rules to be specified | NOT RUN | {body} |')
rows+=['','Quality requirements have their own mechanism/evidence/remaining-check matrix in [NFR evidence](nonfunctional-requirements-and-evidence.md). Detailed functions and operations are explained in feature chapters and API documents; source links avoid unstable line-number references.']
write('90-Developer-Reference/Requirements/requirements-traceability-matrix.md','\n'.join(rows))
nfr=[('NFR-01','Session confidentiality','HTTP-only, SameSite panel cookies; hashed server tokens; scrypt password storage.','src/server/auth.js','F-02','Configured mechanism; account DB integration NOT RUN.','Inspect deployed HTTPS cookies, expiry and revocation using disposable accounts.'),('NFR-02','Authorization isolation','Role, access, ownership and public projections restrict each domain.','src/server/routes/admin.js','F-10','Local role/route checks pass where cataloged; cross-user live matrix NOT RUN.','Run wrong-role and wrong-owner requests in an isolated DB.'),('NFR-03','Concurrent data integrity','Transactions serialize selected business/table operations; revisions reject stale changes.','src/server/routes/table-reservations.js','F-09','Unit logic checks pass; simultaneous DB integration NOT RUN.','Prove overlapping confirmations cannot both succeed on a replica set.'),('NFR-04','Input robustness','Bounded strings/numbers, enum/date/image validation and controlled errors.','src/server/http.js','F-20','Named validation tests pass; no exhaustive fuzzing claim.','Exercise malformed bodies at deployment ingress and check maximum body behavior.'),('NFR-05','Privacy of public maps','Coarsened waste groups, suppression thresholds and public projections omit contacts.','src/server/wasteMap.js','F-14','Public-contract tests pass; no formal anonymity guarantee.','Review output against small-population re-identification and consent policy.'),('NFR-06','Usable fallback','Static hero, reduced motion, provider fallback and validated SOS cache.','src/client/src/HeroScene.jsx','F-01','Source and fixture checks; browser/offline verification NOT RUN.','Check keyboard, narrow screens, assistive tools, reduced motion and failed media.'),('NFR-07','Performance','Lazy map modules, bounded API queries and CDN media delivery.','src/client/src/main.jsx','F-11','Production build PASS; no latency, LCP, memory or throughput target measured.','Proposed: agree device/network budgets, then record reproducible measurements.'),('NFR-08','Availability and recovery','Controlled API failures, partial fetch fallbacks and some upload compensation.','src/server/plasticloop-history.js','F-16','Failure-path fixtures are not an uptime test.','Define backup/restore and outage objectives; exercise staged provider/DB failures.'),('NFR-09','Maintainability and portability','Shared domain modules with three panel builds and routing verification.','scripts/build-panels.js','F-01','Three-panel production build and routing PASS at audit snapshot.','Recheck builds and route aliases after deployment/configuration changes.'),('NFR-10','Data provenance','Source/date/verification metadata and explicit unverified geography/history states.','src/server/places.js','F-13','Contract tests PASS; field truth, source licensing and provider coverage unverified.','Obtain reviewed sources and evidence before publishing factual claims.')]
write('90-Developer-Reference/Requirements/nonfunctional-requirements-and-evidence.md','# Nonfunctional requirements and evidence\n\nNo measured SLA, accessibility certification or performance budget was supplied. These records separate implemented mechanisms from quality outcomes still to be measured.\n\n| ID / quality | Existing mechanism and source | Evidence | Remaining verification |\n| --- | --- | --- | --- |\n'+'\n'.join(f'| {a} — {b} | {c} {src(d)}; {e} | {v} | {n} |' for a,b,c,d,e,v,n in nfr)+'\n\nSee [existing test catalog](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md), [safe test strategy](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md) and [risk register](../04-Validation-and-Security/risks-limitations-and-unverified-assumptions.md).')
write('02-Database-and-API/Architecture/application-structure.md','''# Application structure

DweepOne has three browser entry applications and a shared backend, not three separate data services. The client serves visitors/customers; vendor and super-admin entries wrap their relevant account/workspace views. [D01](../05-Diagrams/D01-system-architecture.md) shows the external boundaries and [D02](../05-Diagrams/D02-frontend-components.md) the browser composition.

| Location | Responsibility |
| --- | --- |
| [src/client/src/main.jsx](../../src/client/src/main.jsx) | Public homepage and feature/view selection |
| [src/vendor/main.jsx](../../src/vendor/main.jsx) | Vendor application entry |
| [src/super-admin/main.jsx](../../src/super-admin/main.jsx) | Administrative application entry |
| [src/shared/panels/Workspace.jsx](../../src/shared/panels/Workspace.jsx) | Shared panel composition with role-specific operations |
| [src/server](../../src/server/) | Domain helpers, validation, storage and route handlers |
| [api](../../api/) | Deployment entry files; some dispatch several logical routes |
| [scripts/panel-config.js](../../scripts/panel-config.js) | Panel ports/base paths |
| [scripts/local-api.js](../../scripts/local-api.js) | Local request adapter to API handlers |
| [vercel.json](../../vercel.json) | Production output and rewrite rules |
| [tests](../../tests/) | Existing automated checks |

Development uses separate local ports (client 5173, vendor 5174, admin 5175). The build script produces the client root and vendor/admin subdirectories in `dist`. Production panel navigation is therefore a path boundary on one origin; local cross-port behavior is not identical to deployment. Session namespaces are controlled in authentication, not merely by which page is visible.

The deployment has 12 source API entry files serving 19 logical handler modules. This is the repository's current function-budget design, not a claim about every hosting plan. Alias rewrites and local direct routes must stay consistent; the separate routing check covers the configured panels.

No code was moved or refactored for this documentation. [D15](../05-Diagrams/D15-build-and-deployment-architecture.md) and [route matrix](../02-Database-and-API/API/route-and-authorization-matrix.md) explain how requests reach the same handlers in both environments.
''')
write('02-Database-and-API/Architecture/frontend-and-state-management.md','''# Frontend and state management

The client uses React component state and URL hash selection instead of an installed routing/store library. Account and workspace components are shared across entries; service-specific components own their forms, fetch states and updates. Administrative menus expose allowed sections, while server authorization remains authoritative.

The homepage combines media presentation, service navigation, public travel content and historical photos. Photo history is fetched from the published-history endpoint and rotates at six-second intervals when motion is permitted; focus, hover, document visibility and reduced-motion preferences affect cycling. Poll/focus refresh can update content without requiring a customer login. Photo metadata and CDN URLs arrive from the server; image bytes are delivered by Cloudinary.

Explorer loads heavier Cesium capabilities on demand. Layers and provider configuration determine terrain, imagery, local building fallback and optional external tiles. Static local geography is distinct from reviewed public business-linked places. The [provider diagram](../05-Diagrams/D16-map-provider-and-data-fallback-flow.md) explains how failure and missing configuration differ from successful provider coverage.

Forms pass JSON to backend routes; response state is not an independent source of truth for authorization or capacity. Revision conflicts require refreshing server state. Pending client requests and tables remain pending until the relevant vendor decision. No global realtime event bus or WebSocket synchronization is claimed.

SOS has validated local caches and optional service-worker behavior. Cache availability depends on prior successful data loading and browser support; offline operation cannot be inferred from a passing build.

Source entry points: [main.jsx](../../src/client/src/main.jsx), [Account.jsx](../../src/shared/panels/Account.jsx), [Workspace.jsx](../../src/shared/panels/Workspace.jsx), [HeroScene.jsx](../../src/client/src/HeroScene.jsx). Feature chapters contain the exact specialized component paths and tests. See [manual cases](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md) for viewport, keyboard, motion and offline verification still NOT RUN.
''')
write('02-Database-and-API/Architecture/backend-and-data-boundaries.md','''# Backend and data boundaries

HTTP route modules validate methods and input, identify the caller where required, then invoke domain/storage helpers. MongoDB is accessed from Node code; browsers receive projections and never database credentials. [D06](../05-Diagrams/D06-data-flow-and-trust-boundaries.md) is a logical DFD rendered with Mermaid flowchart notation.

The shared [endpoint wrapper](../../src/server/http.js) adds no-store caching, validates JSON POSTs, rejects explicit cross-origin browser writes and returns controlled errors. Non-browser clients can omit Origin: that check is not authentication. The [images handler](../../src/server/routes/images.js) has its own maintenance-token contract, so its error/header behavior is documented separately.

[database.js](../../src/server/database.js) caches collection initialization and requested indexes and supplies MongoDB sessions for transactions. There is no SQL schema or ORM. Runtime helpers enforce types, ownership and state transitions. Transaction-capable MongoDB is necessary for paths that group writes; standalone or unavailable storage cannot prove those paths work.

Three persisted reservation concepts intentionally differ. `bookings` allocates vendor inventory and captures totals; `serviceRequests` records customer-provider coordination; `tableReservations` shares an owner-level table configuration and rechecks confirmed overlaps. Do not join them into one implied capacity ledger.

Cloudinary upload and database update cross different systems. History implements compensation and retirement retry metadata, but no global distributed transaction exists. Google verifies ID tokens through its library before resolving client identity. Map providers and CDN assets can be fetched directly by browsers; data origin and coverage remain separate from application authentication.

Live API, database, media and identity verification is still required in an isolated configured environment. Current evidence is in the [test catalog](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md), with explicit skips rather than inferred integration success.
''')
vr=['# Input validation catalog','Each group links to a current functional requirement and authoritative feature/source details. These are domain-specific checks; they do not imply every possible malicious input has been tested.','']
for f in F:
 vr += [f"## {f['validationId']}",f"**{f['requirementId']} / {f['title']}**\n\n{f['validation']}\n\n**Authorization:** {f['authorization']}\n\n**Failure contract:** {f['errors']}\n\n**Source and case links:** {feat(f)}; "+(', '.join(tc(c) for c in tests(f)) or 'no dedicated automated case')+'.']
write('04-Validation-and-Security/input-validation-catalog.md','\n\n'.join(vr))
write('04-Validation-and-Security/authentication-authorization-and-data-exposure.md','''# Authentication, authorization and data exposure

Password login uses scrypt and opaque random session tokens. The server stores a token hash, not a reusable raw cookie value. Sessions expire after seven days and include panel/account epoch checks. Cookie options include HttpOnly, SameSite=Lax and secure production handling. Authentication is not a general JWT bearer-token design. Registration creates an account without automatically signing in. See [D07](../05-Diagrams/D07-password-login-and-session-sequence.md) and [auth.js](../../src/server/auth.js).

Google authentication is optional and client-only. A ten-minute single-use challenge binds an ID token to the initiated flow. The server validates Google claims and resolves the linked identity. An email match alone does not silently merge existing accounts; explicit authenticated linking is required. This is ID-token verification, not an implemented authorization-code/client-secret exchange. [D08](../05-Diagrams/D08-google-login-and-linking-sequence.md) explains the boundary.

| Boundary | Enforced access | Exposure limitation |
| --- | --- | --- |
| Public catalogs/content | No login for approved listings, notices, published photos | Published fields only; publication still requires owner permission |
| Client requests | Customer's own records; participating vendor's inbox | No general cross-customer read |
| Vendor inventory/businesses | Vendor ownership plus relevant business state | Visible menu alone never grants access |
| Main admin views | Owner/reviewer/support/collector grants | Support reservations view covers `bookings` only |
| History and travel notices | Super-admin owner; legacy missing-access fallback is owner in these handlers | Draft excluded from public API; existing CDN URL may remain publicly reachable |
| Geography review | Owner/reviewer | Imported OSM record is not public verified evidence by default |
| Waste records | Owner or assigned collector for precise records | Public grouped cells suppress small counts and omit contacts |
| Generic image maintenance | Server-side IMAGE_ADMIN_TOKEN bearer credential | Not an ordinary admin session route; never expose token in client code |

Origin checks complement session checks but accept non-browser clients without Origin. Login attempt limits exist; no platform-wide spam protection, MFA, formal penetration test or comprehensive audit of every mutation is claimed. Account disable/enable invalidates prior sessions through epoch changes. Administrative review/account operations include audit records where explicitly implemented.

The [route matrix](../02-Database-and-API/API/route-and-authorization-matrix.md) and [validation groups](input-validation-catalog.md) define exact feature boundaries. Security testing remains scoped to named checks; the [risk register](risks-limitations-and-unverified-assumptions.md) records remaining work.
''')
risks=[('R-01','High','Unauthenticated arrival increments and non-atomic scan/count writes','Counts can be manipulated or diverge after a partial failure; do not call them verified passengers.','FR-18 / FR-21'),('R-02','High','Five MongoDB integration tests skipped','Ownership, concurrency and transaction behavior need disposable-replica-set evidence.','FR-02, FR-03, FR-05, FR-08, FR-09'),('R-03','High','Public waste intake lacks demonstrated broad abuse controls','Contact/location intake can attract spam; grouped output is not a formal anonymity proof.','FR-14 / FR-22'),('R-04','Medium','No browser/device/accessibility execution in this pack','Build and fixture PASS cannot establish visual usability, offline operation or performance.','NFR-06, NFR-07'),('R-05','Medium','External Google/Cloudinary/map services not live-tested here','Configured code does not establish valid origins, credentials, CDN delivery or island coverage.','FR-03, FR-12, FR-16, FR-20'),('R-06','Medium','Historical GIS manifest empty','Comparison cannot demonstrate island change without licensed reviewed aligned snapshots.','FR-19 / FR-23'),('R-07','Medium','Three reservation models and limited admin directory','Support visibility is incomplete if users assume all requests share one ledger.','FR-07, FR-08, FR-09 / FR-24'),('R-08','Medium','Geography and SOS provenance has finite review dates','A static date or imported shape is not present-day field verification.','FR-11, FR-12, FR-13, FR-15'),('R-09','Medium','CDN/DB lifecycle is not globally atomic','Some orphan/retired media and publicly accessible draft URLs are possible; confirm cleanup and policy.','FR-16, FR-20'),('R-10','Medium','No documented retention/backup/restore SLA evidence','Long-lived reports, scans and audit records need explicit lifecycle decisions.','NFR-05, NFR-08')]
write('04-Validation-and-Security/risks-limitations-and-unverified-assumptions.md','# Risks, limitations and unverified assumptions\n\nPriorities are documentation recommendations, not incident reports or findings from penetration testing. No production compromise is asserted.\n\n| ID | Priority | Observed gap | Implication | Requirements |\n| --- | --- | --- | --- | --- |\n'+'\n'.join('| '+' | '.join(r)+' |' for r in risks)+'\n\nOwners are unassigned. Remediation proposals and acceptance criteria are in the [local issue backlog](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md). No mitigation was implemented during this documentation task. Assumptions requiring external confirmation include legal/licensing permission for historical images, current contact accuracy, deployment secrets, production database topology, recovery capability and device/network quality targets.')
write('99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md','''# Test strategy and safe environments

Evidence was collected at source commit `6fcffe6085d65be37264d572ea2608a310d0faae`. This documentation-only stage reuses the unchanged-source results rather than rerunning identical application checks. Node v24.21.0 and npm 11.19.0 were recorded. Local command completion is evidence for that run only.

| Check | Safe execution / scope | Actual result |
| --- | --- | --- |
| Unit/fixture/mock and opt-in suite | `env -u TEST_MONGO_URI -u TEST_ALLOW_REMOTE -u MONGODB_URI -u MONGODB_DATABASE npm test` | 122 tests: 117 PASS, 0 FAIL, 5 skipped → NOT RUN |
| Production build | `npm run build` | Client, vendor and admin builds PASS |
| Panel routing | `npm run test:routing` | 1 PASS; local server binding required sandbox permission |
| Documentation checks | Relative links, anchors, IDs and Mermaid parser | See final [quality report](documentation-quality-report.md) |

Raw logs: [suite](../99-Testing-and-Evidence/Planning-Archive/evidence/unit-tests.txt), [build](../99-Testing-and-Evidence/Planning-Archive/evidence/production-build.txt), [routing](../99-Testing-and-Evidence/Planning-Archive/evidence/panel-routing.txt). Together the two test commands contain 123 named checks: 118 passed and five did not run. A build is a separate check, not another test case.

The suite mixes pure validation, mocked routes and data-contract fixtures. Some assertions inspect source/static assets rather than executing a browser. Test names and linked test bodies define their actual coverage. Database integration cases require an explicitly isolated test MongoDB target and remain skipped in this run. No production records, uploaded media, notices, external messages or emergency calls were created.

## Coverage approach

Functional and edge checks cover domain fields, approval states, date/capacity calculations, projections and component/data contracts. Authentication/authorization checks cover supported panel and ownership behaviors where fixtures exist. Route tests exercise selected method/error/role responses. Integration requires MongoDB transactions and cannot be replaced with a green validation test. Browser responsiveness, keyboard accessibility, visual motion, external sign-in, upload delivery and offline SOS require the separate manual plan.

## Safe future integration

Use a disposable local replica set, a uniquely named test database and non-production accounts/assets. Review each test's setup/teardown before enabling `TEST_MONGO_URI`; do not point cleanup code at an existing database. Keep `TEST_ALLOW_REMOTE` unset unless a separately approved isolated target is necessary. Record server topology, test command, commit, seed fixtures, results and cleanup confirmation. Do not store secrets in logs. This pack supplies the plan, not execution authorization for a remote target.

After source changes, rerun the relevant tests and the three-panel build. Broaden tests only for new failures or changed boundaries. Every future result must preserve its execution environment and timestamp; do not overwrite historical audit logs to imply a later run.
''')
cat=['# Existing test-case catalog and results','''The existing suite contains 122 checks (117 PASS, five skipped/NOT RUN); the separate routing run adds one PASS. There are 123 catalog entries below. These are observed outcomes at the audited commit, not end-to-end feature certificates. Test descriptions state the expected contract in the test author's own case name; linked test bodies supply setup, inputs and assertions. No new tests were written for this documentation-only change.

Procedure for suite entries: execute the isolated-environment command in the [strategy](test-strategy-and-safe-environments.md); the runner executes the linked fixture/assertion body. Routing uses its separate command. Actual evidence is linked per case. For skipped integration entries, successful execution is expected only after an isolated transaction-capable database is supplied; no assertions ran in this audit.''']
for c in C:
 actual='Runner recorded PASS; assertions completed without a reported failure.' if c['status']=='PASS' else 'Runner skipped this database integration case; assertions were NOT RUN.'
 cat += [f"## {c['id']}",f"**Case:** {c['name']}\n\n**Source / procedure:** {src(c['source'])}; execute the applicable command above.\n\n**Expected:** The contract stated by “{c['name']}” holds for the fixtures and assertions defined in that source.\n\n**Actual — {c['status']}:** {actual}\n\n**Evidence:** [{c['log']}](../99-Testing-and-Evidence/Planning-Archive/evidence/{c['log']})."]
write('99-Testing-and-Evidence/QA/test-case-catalog-and-results.md','\n\n'.join(cat))
manual=['# Integration and manual acceptance plan','''All cases below are proposed, not executed. No browser interactions or live provider transactions were performed for this pack. MAN-19 is BLOCKED by the missing reviewed GIS dataset; other cases are NOT RUN and list their prerequisites. Use disposable accounts/records and owned or licensed media in an isolated environment. Never place real emergency calls as a test.

For each case capture date, commit, environment, role, sanitized input, observed result, screenshot/network evidence where useful, and cleanup. Test both success and the stated invalid/unauthorized boundary. A rejected operation should not mutate unrelated state.''']
for f in F:
 status='BLOCKED — reviewed aligned GIS imagery is absent' if f['id']=='F-19' else 'NOT RUN'
 manual += [f"## {f['manual']}",f"**{f['title']} — {status}.**\n\n**Requirement / actors:** {f['requirementId']}; {f['roles']}.\n\n**Setup:** {f['pre']} Use isolated data and configured providers where applicable.\n\n**Procedure:**\n\n"+'\n'.join(f'{i+1}. {s}' for i,s in enumerate(f['workflow']))+f"\n{len(f['workflow'])+1}. Exercise an invalid field and an unauthorized or unavailable-state path from the feature's validation rules; record the response and confirm no unintended write. For a read-only view, simulate missing data/provider failure.\n\n**Expected success:** {f['post']}\n\n**Expected boundary:** {f['errors']}\n\n**Actual:** No execution evidence; {status}.\n\n**Review and cleanup:** {feat(f)}; remove only disposable test records/assets through the approved test cleanup. Do not treat deletion or publication in a live deployment as part of this documentation task."]
manual += ['## Cross-cutting browser acceptance','At narrow and wide viewports, check keyboard traversal, focus visibility, form labels, loading/empty/error states and readable contrast. Enable reduced motion, hide/show the tab and block CDN/map requests. For SOS, first populate a valid cache, then disconnect and inspect fallback behavior without calling a number. Record actual evidence before claiming accessibility or offline support. All these checks are NOT RUN.']
write('99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md','\n\n'.join(manual))
print('Generated overview, requirements, architecture, security and test chapters')
