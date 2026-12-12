# Documentation plan — approved

## Approval record

The user approved this plan with “yes” on 12 December 2026. Full generation is authorized and the chapters are now available from the [documentation home](../README.md). The proposal below is retained as the agreed baseline; future-tense statements describe the plan at approval, not outstanding permission requests.

The approved deliverable will explain the existing DweepOne application for university evaluation, using current source as the primary evidence. It will not rebuild the app, change schemas or functional behavior, run production mutations, or create remote GitHub Issues/Projects.

Read the [audit](01-Repository-Audit.md) and [20-feature inventory](02-Feature-Inventory.md) first. Local check outputs are already available under [evidence](evidence/). The initial documentation task coordination record is in this pack rather than the existing work tracker, because the current task requires every documentation artifact to stay inside `docs of project`.

## Proposed folder and file structure

At the proposal stage only `00-Planning/` and the root README existed. The approved structure below has now been generated. Each full-stage folder will receive an index where useful; all cross-document/source links will be relative.

```text
docs of project/
  README.md                         # Reader navigation and report status
  00-Planning/
    01-Repository-Audit.md           # Existing Stage 1 audit
    02-Feature-Inventory.md          # Existing feature/source/test inventory
    03-Documentation-Plan.md         # This approval proposal
    evidence/                       # Current raw safe-check outputs
  01-Project-Overview/
    README.md
    purpose-scope-and-stakeholders.md
    technology-stack-and-rationale.md
    terminology-and-status.md
  02-Requirements/
    README.md
    software-requirements-specification.md
    requirements-traceability-matrix.md
    nonfunctional-requirements-and-evidence.md
  03-Architecture/
    README.md
    application-structure.md
    frontend-and-state-management.md
    backend-and-data-boundaries.md
  04-Database/
    README.md
    collection-dictionary.md
    relationships-indexes-and-transactions.md
    privacy-retention-and-migration-boundaries.md
  05-API-Documentation/
    README.md
    route-and-authorization-matrix.md
    account-and-administration-api.md
    business-and-reservation-api.md
    geography-environment-and-content-api.md
    media-api-and-error-contracts.md
  06-Feature-Documentation/
    README.md
    01-visitor-homepage.md
    02-accounts-and-sessions.md
    03-google-sign-in.md
    04-profiles.md
    05-business-review.md
    06-service-catalogs.md
    07-vendor-inventory-bookings.md
    08-client-service-requests.md
    09-restaurant-tables.md
    10-admin-governance.md
    11-island-explorer.md
    12-building-visualization.md
    13-reviewed-places.md
    14-plasticloop.md
    15-island-sos.md
    16-historical-photo-carousel.md
    17-travel-notices.md
    18-arrival-counter.md
    19-historical-map-comparison.md
    20-media-storage.md
  07-Validation-and-Security/
    README.md
    input-validation-catalog.md
    authentication-authorization-and-data-exposure.md
    risks-limitations-and-unverified-assumptions.md
  08-Testing-and-QA/
    README.md
    test-strategy-and-safe-environments.md
    test-case-catalog-and-results.md
    integration-and-manual-test-plan.md
    documentation-quality-report.md
    evidence/                       # Later check logs, if checks are rerun
  09-Project-Management/
    README.md
    github-project-workflow.md
    proposed-issue-backlog.md
    milestones-and-definition-of-done.md
    documentation-work-tracker.md
  10-Academic-Presentation/
    README.md
    teacher-evaluation-guide.md
    demo-and-viva-sequence.md
    questions-evidence-and-limitations.md
  11-Diagrams/
    README.md
    D01-system-architecture.md
    D02-frontend-components.md
    D03-actors-and-use-cases.md
    D04-identity-and-commerce-erd.md
    D05-geography-content-and-media-erd.md
    D06-data-flow-and-trust-boundaries.md
    D07-password-login-and-session-sequence.md
    D08-google-login-and-linking-sequence.md
    D09-business-review-state-machine.md
    D10-service-request-activity.md
    D11-table-reservation-sequence.md
    D12-place-import-and-review-activity.md
    D13-waste-privacy-and-assignment-flow.md
    D14-content-publication-sequence.md
    D15-build-and-deployment-architecture.md
    D16-map-provider-and-data-fallback-flow.md
    D17-arrival-reporting-state-machine.md
```

There will be no duplicate full feature chapters in multiple folders. The architecture/API/validation chapters will link to feature details and diagrams instead of copying competing explanations. The homepage archive and GIS historical comparison receive different feature IDs because they have different datasets and prerequisites.

## Proposed diagrams and why each is necessary

The following descriptions were approved before diagram generation. Final syntax verification is recorded in the [quality report](../08-Testing-and-QA/documentation-quality-report.md).

| ID | Diagram / Mermaid form | Specific purpose and implementation boundary | Features and verification references |
| --- | --- | --- | --- |
| D01 | System architecture / flowchart | Separate three browser panels, shared Node handlers, MongoDB, Cloudinary, Google identity and map providers. Show direct browser media/map delivery separately from database access. | All features; build and route checks; `scripts/build-panels.js`, `scripts/local-api.js`, `src/server/database.js` |
| D02 | Frontend component architecture / flowchart | Explain client route selection, lazy Explorer modules, shared Account/Workspace and separate vendor/admin entry points without inventing a frontend router/store library. | F-01, F-04, F-06, F-10–F-17; `src/client/src/main.jsx`, `src/shared/panels/Workspace.jsx` |
| D03 | Actor/use-case map / flowchart with actor nodes and system boundary | Show anonymous vs customer vs vendor access and owner/reviewer/support/collector differences. Mermaid flowchart will be explicitly labeled an actor/use-case representation, not strict UML notation. | F-02–F-18; authorization checks and account/dashboard tests |
| D04 | Identity and commerce ERD / erDiagram | Show shared identity index and role records, sessions/Google links, businesses/inventory and the three distinct reservation/request models. Identify owner-level restaurant capacity. | F-02–F-10; account-storage, platform, service-request and table-reservation modules |
| D05 | Geography, content and media ERD / erDiagram | Model places, waste contacts/assignment, notices, history metadata, media references and arrival records; explicitly label non-FK references/embedded fields and relationships without a hard DB constraint. | F-13–F-20; corresponding domain modules and data-validation tests |
| D06 | Logical level-1 DFD / flowchart | Trace public reads and protected writes, identity checks, file upload and private-to-public projections. Label processes, stores and trust boundaries. Explain Mermaid's approximation of traditional DFD notation. | F-02, F-06, F-08, F-09, F-13, F-14, F-16, F-17, F-20 |
| D07 | Password login/session validation / sequenceDiagram | Explain scrypt verification, opaque token hashing, panel cookie, TTL/epoch checks and logout; distinguish registration from an authenticated session. | F-02; `src/server/auth.js`, `src/server/routes/auth.js`, `tests/accounts.test.js` |
| D08 | Google login and account linking / sequenceDiagram | Explain browser-bound challenge, ID-token verification, client-only account resolution and explicit linking. No invented OAuth authorization-code/client-secret flow. | F-03; Google unit and integration tests (integration currently NOT RUN) |
| D09 | Business review lifecycle / stateDiagram-v2 | Show pending, approved, changes_requested, rejected, suspended and deletion constraints, actors and revision guards. Include actual resubmission transitions. | F-05, F-10; business/admin routes and dashboard tests |
| D10 | Client request activity / flowchart | Explain browsing, authentication, validated request creation, pending review, owner availability acknowledgement, decision/cancellation and scoped inbox updates. Do not imply automatic room/vehicle inventory allocation. | F-08; request-validation and integration tests |
| D11 | Restaurant table reservation / sequenceDiagram | Show customer selection, pending request and owner confirmation as distinct operations; illustrate shared table-pool transaction and rechecked overlaps, cancellation and idempotency. | F-09; table tests; concurrency integration currently NOT RUN |
| D12 | Place import and review activity / flowchart | Distinguish imported unverified OSM records from vendor-owned submissions and reviewed public places; show duplicate/claim and linked-business approval gates. | F-13; places/POI tests and importer |
| D13 | Waste reporting, access and publication / flowchart | Show anonymous intake, private location/contact data, owner review/collector assignment and public grouped areas. End at implemented states; do not invent completion/reward processing. | F-14; `src/server/wasteMap.js`, `tests/environment-map.test.js` |
| D14 | Admin content publication / sequenceDiagram | Explain draft versus public state and revision checks; use an alternative branch for photo upload to Cloudinary versus text-only notices, preserving their differing data contracts. | F-16, F-17; history/notice route tests; live publishing currently NOT RUN |
| D15 | Build and deployment architecture / flowchart | Contrast separate local ports with same-origin built paths, local API adapter and Vercel alias dispatch. Show 12 source API entry files, not 19 separately deployed servers. | Build/routing results; `vercel.json`, `scripts/panel-config.js`, API dispatchers |
| D16 | Explorer provider and data fallback / flowchart | Show optional imagery/terrain/photorealistic loading, local fallback, cancellation/cleanup and verified versus local POI data. No claim of guaranteed external coverage. | F-11, F-12, F-13; provider/building/location tests |
| D17 | Arrival reporting state machine / stateDiagram-v2 | Explain 06:00 opening, 18:00 close, retained count and next 06:00 rollover. State explicitly that time/ID gates are not trusted passenger authentication. | F-18; `src/server/sea-route-visitors.js`, `tests/sea-route-visitors.test.js` |

These 17 diagrams cover architecture, component relationships, actors, entities, DFD, sequences, activities, feature flowcharts, state machines, deployment, authentication and API communication. Dedicated extra diagrams for simple profile edits, static contacts or an empty historical dataset would add repetition; those feature chapters will reference the relevant shared diagrams and explain their specific workflow in text.

### Required explanation around every diagram

Each diagram document will use the requested A–I structure:

A. **Diagram Title** — precise D-ID/title.
B. **Brief Introduction** — what part of DweepOne is represented.
C. **Purpose of the Diagram** — the specific question the diagram answers.
D. **Diagram** — Mermaid code, with a notation caveat for use-case/DFD approximations.
E. **How the Diagram Works** — a step-by-step walkthrough tied to nodes/messages/guards.
F. **Importance to This Project** — why the distinction matters for evaluation or maintenance.
G. **Relationship to the Actual Implementation** — relative source links, APIs, functions and collections.
H. **Validation and Verification** — concrete rules/test names/results plus untested boundaries.
I. **Key Takeaway** — the single behavior the evidence supports.

One main diagram per file keeps explanation and verification unambiguous. Shared diagrams are linked from feature chapters, not reproduced without context. MongoDB ERDs will be described as logical models; no invented foreign-key enforcement or SQL schema.

## Feature chapter standard

Each of the 20 inventory entries will become its own Markdown document with:

- Feature ID/title, summary, purpose, roles and status.
- Functional requirement IDs, preconditions and postconditions.
- The implemented workflow, business logic and actual input limits.
- Role, ownership, access-level and revision/idempotency checks where present.
- Error handling and meaningful HTTP statuses.
- MongoDB reads/writes, embedded values and relevant transactions/indexes.
- Exact source references, appropriate shared diagram links and related features.
- Named existing tests, expected/observed results and manual cases marked NOT RUN or BLOCKED.
- Known limits, dataset prerequisites and a distinction between implemented code and live evidence.

No file will assert that clicking a UI button completes a workflow without checking the backend path. Error/status handling and state guards will be described individually rather than copied as generic security prose.

## Requirements and traceability strategy

The SRS will describe the current application first and mark future work separately. Proposed identifiers: `FR-01` onward for functional requirements, `NFR-01` onward for nonfunctional requirements, `F-01`–`F-20` for features, `D01`–`D17` for diagrams, and `TC-...` for cataloged test cases.

The traceability matrix will contain:

`Requirement → implementation status → feature → exact source/function → diagram → validation rule → named test/case ID → observed result/evidence → remaining verification`.

Implementation statuses: **Implemented**, **Partially implemented**, **Planned**, **Unverified**. Test statuses: **PASS**, **FAIL**, **NOT RUN**, **BLOCKED**. These are different dimensions. A skipped integration case is NOT RUN, not PASS; a configured provider is not proof of a successful connection; a passing unit test does not satisfy an entire end-to-end requirement.

NFRs will report observed mechanisms (for example, HTTP-only cookies, bounded inputs, async loading and provider fallback). Performance targets, availability percentages, accessibility conformance and retention SLAs will be labeled proposed/unverified unless measured or explicitly supplied. Stack rationale will distinguish observable architectural fit from undocumented original author intent.

## Testing and safe verification plan

The audit has already run the local suite, build and routing test. Full generation can catalog those logs without re-running identical checks unnecessarily.

1. Inventory all named tests and distinguish unit/mock tests from five database integration cases.
2. Record expected results from assertions, observed PASS/FAIL from logs, and skipped database cases as NOT RUN.
3. Add clearly unexecuted manual cases for sign-in, role isolation, uploads/publication, booking lifecycle, browser responsiveness, reduced motion, offline SOS and provider failure.
4. Do not run against production MongoDB or publish test notices/photos. If integration execution is later approved with a disposable local replica set, record its isolation and destruction policy separately.
5. Validate every source/document link and every requirement/feature/diagram/test identifier.
6. Parse/render Mermaid with suitable tooling if available. No parser/CLI is installed now. A temporary documentation-only tool can be used after approval; do not alter application dependencies to install it. If rendering remains unavailable, record NOT RUN rather than claiming valid diagrams.
7. Review the diagrams against the source a second time, particularly ownership references, confirmed-versus-pending capacity, anonymous endpoints and external-data limitations.
8. Confirm the final Git diff is limited to `docs of project`; build output remains ignored. Do not modify the old README/work tracker despite documentation drift.

## GitHub Project proposal

The proposed board follows exactly **Backlog → To Do → In Progress → In Review → Done**. It will exist as Markdown instructions/backlog, not a remote GitHub Project.

Suggested fields: ID, title, category, priority, owner (unassigned unless known), status, feature/requirement IDs, source/diagram links, acceptance criteria and test evidence. Each full issue draft will include the description, requirements, acceptance criteria, related paths/diagrams and testing checklist requested in the master task.

Initial themes to expand after approval:

| Theme | Suggested initial status | Why |
| --- | --- | --- |
| Full documentation generation and evidence linking | To Do after approval | Audit/plan complete; full artifacts not yet approved |
| Documentation review and academic walkthrough | Backlog | Requires generated chapters/diagrams |
| Disposable MongoDB integration execution | To Do | Five current integration cases not run |
| Browser/device/accessibility and offline checks | To Do | No current browser evidence |
| Trusted arrival-count/operator boundary and atomic scan update | Backlog, high priority proposal | Counter is not authenticated passenger tracking |
| Reviewed historical map snapshots and licensed source data | Backlog | Empty GIS history manifest |
| Complete waste collection proof/status workflow | Backlog | Intake/review/assignment does not implement full fulfillment |
| Reviewed POIs and building/provider verification | Backlog | Local geography is not field verification |
| Live Google/Cloudinary/ion deployment verification | To Do in an approved test environment | Configuration-dependent features need live evidence |
| Reconcile legacy documentation and booking-directory coverage | Backlog | Existing prose/models diverge; changes outside this task |

Completed local checks can be recorded as Done for that specific run. Implemented code should not automatically be moved to Done when operational acceptance criteria remain unverified. No issues, assignments, milestones or Projects will be created remotely without separate approval.

## Academic evaluation order

The proposed teacher guide will proceed in this order:

1. Problem, island stakeholders and current project scope.
2. Architecture and technologies with source-based rationale.
3. Roles, account/session security and access boundaries.
4. Vendor application → moderation → public listing.
5. Client request and restaurant table confirmation; contrast operational bookings.
6. Explorer, reviewed places and map/data limitations.
7. PlasticLoop private reporting and public aggregation.
8. Travel notices and historical photo publishing.
9. Arrival counter and SOS, including their explicit limits.
10. Data model, API contracts, validations and transaction examples.
11. Test evidence, demonstrations possible without a live DB, and checks still unverified.
12. Prioritized improvements and honest conclusions.

The demo guide will have a fallback route for unavailable accounts/database/provider access. It will never stage an invented successful transaction or imply an emergency call was tested.

## Definition of completion after approval

- Approved chapters and diagram files generated inside the exact requested root.
- All 20 feature entries covered, including partial/unverified features.
- Every diagram has A–I explanations and implementation/test references.
- SRS and matrix link requirements to actual code, validations and evidence.
- Test catalog uses PASS/FAIL/NOT RUN/BLOCKED accurately.
- Relative paths/links checked; Mermaid rendering result recorded honestly.
- Project backlog and academic guide supplied; no remote GitHub changes.
- Final report lists created files, diagrams, feature count, tests, unresolved facts and next steps.
- Source code and existing application behavior remain unchanged.

**Approval gate resolved:** the user approved generation. See the [quality report](../08-Testing-and-QA/documentation-quality-report.md) for final results and remaining runtime verification.
