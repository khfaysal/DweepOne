# F-10 — Admin directories, team permissions and audit

## Summary, purpose and importance

Provide access-specific administrative views, teammate creation and account status management with selected audit records. Access-specific administrative views divide review, support, collection and owner duties.

**Implementation status:** Implemented.

**Roles:** Super admin owner, reviewer, support and collector access levels.

## Functional requirements

- [FR-10](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-10): Provide access-specific administrative views, teammate creation and account status management with selected audit records.
- Enforce the specific rules in [VR-10](../04-Validation-and-Security/input-validation-catalog.md#vr-10) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Authenticated super_admin account; the specific route view/action is granted to its access level.

**After:** Authorized records are listed or administrative state changes persist; protected writes produce audit entries where implemented.

## Step-by-step workflow

1. Sign in to the admin panel and load the permitted navigation.
2. Review directories, profiles, operational reservations or audit history according to access.
3. Owner creates reviewer/support/collector teammates or enables/disables eligible accounts.
4. Review the corresponding recorded action and refresh state.

## Business logic

Owner has broad governance; reviewer businesses/activity; support accounts/reservations; collector overview plus assigned-waste APIs. Account status changes bump epoch. The operational reservation directory reads bookings, not a combined service/table-request collection.

## Input validation rules

Search strings ≤100 are regex-escaped; account IDs must be 24 hex characters. Teammate access is limited to reviewer/support/collector; admin password policy applies. Review/action fields have domain limits.

## Authorization checks

Grants are checked server-side, not only hidden in navigation. Owner cannot use the disable route to change arbitrary owner-admin targets outside its allowed target filter.

## Error handling

403 missing grant, 400 malformed choice/ID, 409 ineligible or changed account/application. General service failures use 503.

## Database and storage operations

Aggregates businesses; reads unioned role account records, bookings and adminAuditLogs; teammate/status/review operations use transactions and selected audit inserts.

## Implementation references

- [src/super-admin/SuperAdminPanel.jsx](../../src/super-admin/SuperAdminPanel.jsx)
- [src/server/routes/admin.js](../../src/server/routes/admin.js)
- [src/server/platform.js](../../src/server/platform.js)

## Relevant diagrams

- [D03 — Actors and authorized use cases](../05-Diagrams/D03-actors-and-use-cases.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D09 — Business review lifecycle](../05-Diagrams/D09-business-review-state-machine.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001) | new passwords use inclusive role-specific length limits | PASS |
| [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002) | guest sessions, anonymous access, account roles and request boundaries | PASS |
| [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003) | panel scope validation and sign-out cookies isolate each workspace | PASS |
| [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004) | accounts, roles, independent applications, session revocation and expiry against MongoDB | NOT RUN |
| [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021) | hotel totals use the confirmed nightly rates and exclude checkout day | PASS |
| [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022) | two dashboards share review, operations, permissions and reservation history | NOT RUN |

[MAN-10](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-10) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Access-specific directories, reviewer/support/collector teammates, account enable/disable and selected audit writes. Admin reservation directory is not a unified view of all three booking models. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
