# F-14 — PlasticLoop intake, assignment and public waste map

## Summary, purpose and importance

Accept waste reports, restrict precise information and publish only eligible generalized groups after owner review. Private intake and generalized public reporting serve collection coordination without publishing individual reporter contacts.

**Implementation status:** Partially implemented end-to-end.

**Roles:** Anonymous reporter; super admin owner; assigned collector; public map reader.

## Functional requirements

- [FR-14](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-14): Accept waste reports, restrict precise information and publish only eligible generalized groups after owner review.
- Enforce the specific rules in [VR-14](../04-Validation-and-Security/input-validation-catalog.md#vr-14) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Reporter provides usable GPS or supported Maps link and contact; public grouping additionally needs coordinates/consent/review.

**After:** A pending private report exists; assignment grants scoped collector access, and approved eligible groups may appear publicly.

## Step-by-step workflow

1. Choose category and supply contact plus GPS or Maps link; optionally consent to public grouping.
2. Submit the pending report.
3. Owner inspects details, assigns an active collector and approves an eligible coordinate report.
4. Public API groups approved eligible reports; assigned collectors inspect precise data.

## Business logic

Public cells are approximately 1 km; groups below 3 are suppressed. Density requires at least 30 eligible reports in 5 visible groups. Link-only locations can support private follow-up but cannot imply coordinate eligibility.

## Input validation rules

Known waste categories; name ≤100; phone text ≤40 with 6–20 digits and permitted punctuation; optional email ≤254; GPS coordinate/accuracy checks; safe supported Maps links; consent only effective with geometry.

## Authorization checks

Intake is public. Precise reads require owner or collector; collectors are filtered by assignedCollectorId. Only owner approves/assigns.

## Error handling

400 bad contact/location or nonconsented approval; 403 role; 404 missing pending report/collector; 409 race on approval. Public response marks truncation if source cap is exceeded.

## Database and storage operations

wasteReports holds private reporter fields, geometry/link, pending/review state and optional collector. Public projection reads only fields needed for aggregation and omits contacts.

## Implementation references

- [src/client/src/WasteReportForm.jsx](../../src/client/src/WasteReportForm.jsx)
- [src/super-admin/WasteReports.jsx](../../src/super-admin/WasteReports.jsx)
- [src/client/src/explorer/WasteMapLayer.jsx](../../src/client/src/explorer/WasteMapLayer.jsx)
- [src/server/wasteMap.js](../../src/server/wasteMap.js)
- [src/server/routes/admin-waste-map.js](../../src/server/routes/admin-waste-map.js)

## Relevant diagrams

- [D05 — Geography, content and media logical ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D06 — Logical data flow and trust boundaries](../05-Diagrams/D06-data-flow-and-trust-boundaries.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D13 — Waste reporting, assignment and public privacy](../05-Diagrams/D13-waste-privacy-and-assignment-flow.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023) | public waste areas require consent, approval and three reports per coarse cell | PASS |
| [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024) | category and status controls keep density hidden below the visible data threshold | PASS |
| [TC-025](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-025) | precise waste locations require owner access and never use the public projection | PASS |
| [TC-026](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-026) | Maps links are validated, parsed only when coordinates are explicit, and retained otherwise | PASS |
| [TC-027](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-027) | report submissions require a usable location and only coordinate reports can reach public grouping | PASS |
| [TC-028](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-028) | collectors see only assigned exact reports | PASS |
| [TC-029](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-029) | only owner approval can make a consented coordinate report map eligible | PASS |
| [TC-030](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-030) | historical comparison needs three reviewed aligned images and provenance | PASS |
| [TC-031](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-031) | SOS uses dated official contacts and previously cached details while offline | PASS |

[MAN-14](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-14) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Public contact/location submission, owner approval/collector assignment and generalized groups exist. Collector completion evidence, rewards and operational fulfillment are not demonstrated. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
