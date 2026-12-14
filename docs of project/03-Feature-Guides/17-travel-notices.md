# F-17 — Public Travel Notice board

## Summary, purpose and importance

Publish sourced travel notices for anonymous public viewing, with safe editing and explicit draft/public states. Anonymous access lets every visitor see published travel updates while owner-only controls govern editing.

**Implementation status:** Implemented.

**Roles:** Super admin owner; every visitor.

## Functional requirements

- [FR-17](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-17): Publish sourced travel notices for anonymous public viewing, with safe editing and explicit draft/public states.
- Enforce the specific rules in [VR-17](../04-Validation-and-Security/input-validation-catalog.md#vr-17) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Owner account for management; database available; notice content must be supplied and checked by the publisher.

**After:** A validated draft or revision-guarded update is saved; only published nondeleted notices appear publicly.

## Step-by-step workflow

1. Open Travel Notice in admin navigation.
2. Create title, priority, details and source; optionally add a source link.
3. Publish after review; edit/unpublish/delete as needed.
4. Public board fetches newest updates, refreshes periodically/on focus and supports manual refresh.

## Business logic

Allowed priorities are information/important/urgent. Saving a published notice updates public content immediately; there is no separate scheduled publish/expiry workflow.

## Input validation rules

Title ≤160, body ≤5000, source ≤300; source URL optional HTTP(S), ≤2000 and without embedded credentials. Mutation IDs/revisions are validated.

## Authorization checks

Only owner-level super_admin manages notices. Public GET requires no login; browser origin checks apply to shared POST wrapper.

## Error handling

400 invalid content/action, 401/403 unauthorized management, 409 stale/missing current revision; public UI distinguishes an empty board from a failed fetch.

## Database and storage operations

travelNotices includes publication/deletion flags, timestamps and revision. Public query projects display fields and sorts updatedAt then _id descending.

## Implementation references

- [src/client/src/TravelNotices.jsx](../../src/client/src/TravelNotices.jsx)
- [src/super-admin/TravelNotices.jsx](../../src/super-admin/TravelNotices.jsx)
- [src/server/travel-notices.js](../../src/server/travel-notices.js)
- [src/server/routes/admin-travel-notices.js](../../src/server/routes/admin-travel-notices.js)

## Relevant diagrams

- [D05 — Geography, content and media logical ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D14 — Photo and travel-notice publication](../05-Diagrams/D14-content-publication-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-106](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-106) | notice validation requires bounded text, known priorities and safe source links | PASS |
| [TC-107](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-107) | public board selects only published, nondeleted notices with public fields | PASS |
| [TC-108](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-108) | draft, publish, edit, unpublish and delete preserve revision protection | PASS |
| [TC-109](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-109) | public endpoint is read only; both admin entry points require authentication | PASS |
| [TC-110](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-110) | anonymous readers receive published notices through the deployed public route | PASS |

[MAN-17](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-17) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Owner publication with source/priority, optimistic revisions and anonymous public viewing. Mocked lifecycle/public-route tests pass; live publishing NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
