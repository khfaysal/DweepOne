# F-15 — SOS directory and offline reuse

## Summary, purpose and importance

Display dated SOS directory information and reuse previously validated cached data when network access fails. Validated cached contacts can remain useful after a prior successful load when a visitor loses connectivity.

**Implementation status:** Implemented directory/cache; not dispatch.

**Roles:** Public visitors needing contact information; data maintainers.

## Functional requirements

- [FR-15](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-15): Display dated SOS directory information and reuse previously validated cached data when network access fails.
- Enforce the specific rules in [VR-15](../04-Validation-and-Security/input-validation-catalog.md#vr-15) and expose the failure states described below.

## Preconditions and postconditions

**Before:** First successful load or a valid prior cache; current contact correctness requires separate review.

**After:** User receives available contacts/facilities with verification/cache context or a clear unavailable state.

## Step-by-step workflow

1. Open Island SOS from the Explorer.
2. Load static directory and reviewed emergency facilities independently.
3. Validate responses and cache successful data.
4. On failure/offline, reuse valid cached information; optionally cache the already-loaded application shell.

## Business logic

One source can remain available when the other fails. Local caching is not live emergency monitoring. Contacts are directory data; no help dispatch, guaranteed rescue or automatic location sharing is implemented.

## Input validation rules

Directory version/date, unique IDs, short phone strings, source labels/HTTPS URLs. Facility list is limited and accepts only verified emergency locations with the frontend location contract.

## Authorization checks

Public read-only access. Facility approval belongs to the place-review workflow, not to directory visitors.

## Error handling

Invalid fresh/cache data is rejected; absent valid cache and failed sources produce an unavailable message. Service-worker registration failure is tolerated.

## Database and storage operations

Static sos/directory.json, public places read, localStorage contact/facility cache and optional service-worker Cache Storage. No SOS dispatch record is written.

## Implementation references

- [src/client/src/sos/SOSDirectory.jsx](../../src/client/src/sos/SOSDirectory.jsx)
- [src/client/src/sos/sosData.js](../../src/client/src/sos/sosData.js)
- [src/client/public/sos/directory.json](../../src/client/public/sos/directory.json)
- [src/client/public/sos-offline-sw.js](../../src/client/public/sos-offline-sw.js)

## Relevant diagrams

- [D01 — System architecture](../05-Diagrams/D01-system-architecture.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D06 — Logical data flow and trust boundaries](../05-Diagrams/D06-data-flow-and-trust-boundaries.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D16 — Explorer providers, data and fallback](../05-Diagrams/D16-map-provider-and-data-fallback-flow.md) — includes the diagram's purpose, walkthrough, source and verification notes.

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

[MAN-15](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-15) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Dated contact metadata and reviewed facilities with cache fallback. Current contact verification, actual device offline reload and emergency response are unverified. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
