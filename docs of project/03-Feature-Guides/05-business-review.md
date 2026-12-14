# F-05 — Vendor applications and business moderation

## Summary, purpose and importance

Accept owned service applications and support guarded administrative review, correction, resubmission and suspension. Moderation separates a provider submission from a listing visitors can discover and request.

**Implementation status:** Implemented.

**Roles:** Vendor applicants; super admin owner/reviewer.

## Functional requirements

- [FR-05](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-05): Accept owned service applications and support guarded administrative review, correction, resubmission and suspension.
- Enforce the specific rules in [VR-05](../04-Validation-and-Security/input-validation-catalog.md#vr-05) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Vendor account exists; reviewer has the businesses grant. Source listing data must be supplied by the owner.

**After:** The business enters the selected valid state, with review feedback/history where applicable and an incremented revision.

## Step-by-step workflow

1. Vendor creates a hotel, restaurant or other supported service application.
2. Admin reviews the business and its submitted details/inventory.
3. Admin approves, rejects, requests corrections or suspends under allowed transitions.
4. Vendor corrects/resubmits a returned or rejected application; public catalogs select approved listings.

## Business logic

Current ordinary edit retains status, whereas resubmit explicitly returns eligible records to pending. Delete is soft and checks selected current/future confirmed commitments. Approval does not certify real-world safety or operating status.

## Input validation rules

Category/type-specific choices, business name ≤120, bio ≤1500, location ≤200, contact ≤150. Review revisions must be nonnegative safe integers. Correction requires area ≤200, note ≤1000 and suggestion ≤1000.

## Authorization checks

Vendors operate only on ownerId-matching businesses. Owner/reviewer grant controls administrative business review. Client-supplied owner/status is not accepted during creation.

## Error handling

400 invalid categories/fields, 404 missing owned record, 409 stale revision, forbidden transition or unresolved commitments; 403 missing grant.

## Database and storage operations

businesses stores status/revision/reviewHistory; inventory may be soft-deleted with a business. Admin decisions write adminAuditLogs transactionally.

## Implementation references

- [src/vendor/VendorPanel.jsx](../../src/vendor/VendorPanel.jsx)
- [src/server/routes/businesses.js](../../src/server/routes/businesses.js)
- [src/server/routes/admin.js](../../src/server/routes/admin.js)
- [src/super-admin/SuperAdminPanel.jsx](../../src/super-admin/SuperAdminPanel.jsx)

## Relevant diagrams

- [D03 — Actors and authorized use cases](../05-Diagrams/D03-actors-and-use-cases.md) — includes the diagram's purpose, walkthrough, source and verification notes.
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
| [TC-111](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-111) | applications need only category, name and bio; inventory cannot enter the application | PASS |
| [TC-112](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-112) | hotel pricing uses Thursday–Saturday weekends and date overrides take precedence | PASS |
| [TC-113](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-113) | mixed weekday and weekend stays calculate each night and preserve saved totals after edits | PASS |
| [TC-114](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-114) | menu items validate meal periods, prices and category | PASS |
| [TC-115](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-115) | stay applications require a supported category and other services do not inherit one | PASS |
| [TC-116](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-116) | food applications require a supported category and stays discard food categories | PASS |
| [TC-117](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-117) | ride applications require a supported ride type and isolate unrelated services | PASS |
| [TC-118](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-118) | sea experiences require a supported category and clear unrelated service categories | PASS |
| [TC-119](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-119) | SeaRoute requires a valid category and stays separate from sea experiences | PASS |

[MAN-05](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-05) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Applications, correction feedback, resubmission, approval/rejection/suspension, ownership and revision checks. Full cross-panel DB flows NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
