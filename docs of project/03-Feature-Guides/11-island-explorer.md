# F-11 — Island Explorer and location discovery

## Summary, purpose and importance

Provide an interactive island map with labeled data sources, searchable locations and recoverable provider failures. Island navigation brings geographic context to services while keeping source and verification limits visible.

**Implementation status:** Implemented; geography/provider verification limited.

**Roles:** Anonymous visitors and all signed-in roles.

## Functional requirements

- [FR-11](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-11): Provide an interactive island map with labeled data sources, searchable locations and recoverable provider failures.
- Enforce the specific rules in [VR-11](../04-Validation-and-Security/input-validation-catalog.md#vr-11) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Browser supports the viewer; bundled data are served. Enhanced providers require configured access; reviewed API places require MongoDB.

**After:** The user can inspect supported layers and location details with their source/verification status visible.

## Step-by-step workflow

1. Open Island Explorer and complete or skip the arrival camera flight.
2. Inspect imagery/terrain/provider status and toggle geographic layers.
3. Search or filter place categories, then select a marker/list item.
4. Read available details and use only supported safe actions.

## Business logic

Camera extents are viewing bounds, not surveyed coastlines. Local OSM context and reviewed API locations retain different verification labels. Marker resources and cancelled loads are cleaned up to avoid stale map state.

## Input validation rules

GeoJSON and coordinates are validated; frontend location contract limits the island area to longitude 92.30–92.35 and latitude 20.56–20.65. Verified records require source/date evidence; action URLs are constrained.

## Authorization checks

Public map access needs no login. Submission/moderation happens through separate protected place APIs.

## Error handling

Partial dataset/provider failures retain available categories/fallback imagery. Invalid geographic records are rejected rather than silently presented as verified.

## Database and storage operations

Reads static GeoJSON and public places/POIs; no map manipulation writes geography to MongoDB.

## Implementation references

- [src/client/src/explorer/CesiumViewer.jsx](../../src/client/src/explorer/CesiumViewer.jsx)
- [src/client/src/explorer/LocationExplorer.jsx](../../src/client/src/explorer/LocationExplorer.jsx)
- [src/client/src/explorer/locationData.js](../../src/client/src/explorer/locationData.js)
- [src/client/src/explorer/locationMarkers.js](../../src/client/src/explorer/locationMarkers.js)

## Relevant diagrams

- [D01 — System architecture](../05-Diagrams/D01-system-architecture.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D02 — Frontend component architecture](../05-Diagrams/D02-frontend-components.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D16 — Explorer providers, data and fallback](../05-Diagrams/D16-map-provider-and-data-fallback-flow.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-007](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-007) | arrival continuously descends from space to an island-scale view | PASS |
| [TC-008](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-008) | arrival completes in 3.5 seconds, skips, and disposes without leaving navigation locked | PASS |
| [TC-034](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-034) | published geographic layers have valid island GeoJSON and unique OSM IDs | PASS |
| [TC-035](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-035) | GeoJSON validation rejects swapped coordinates, malformed rings and duplicates | PASS |
| [TC-036](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-036) | GeoJSON loading reports HTTP and invalid JSON failures | PASS |
| [TC-047](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-047) | island frame covers both labeled islands and cancelled geography leaves no layer | PASS |
| [TC-048](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-048) | snapshot adapter labels all 28 actual OSM records as development data without commercial claims | PASS |
| [TC-049](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-049) | partial repository errors preserve available categories and report failures; abort never returns stale results | PASS |
| [TC-050](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-050) | live adapter loads only reviewed API records and never promotes the OSM snapshot | PASS |
| [TC-051](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-051) | search intersects category with case/accent-insensitive terms and honest empty categories | PASS |
| [TC-052](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-052) | coordinates copy in latitude-longitude order and missing addresses stay hidden | PASS |
| [TC-053](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-053) | detail cards expose available fields and keep unverified POIs free of booking and invented images | PASS |
| [TC-054](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-054) | location contract rejects unsafe links, unverifiable verification and invalid positions | PASS |
| [TC-055](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-055) | reservation actions require explicit support, evidence-backed records and a safe URL | PASS |
| [TC-056](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-056) | representative polygon anchors avoid holes and invalid geometry | PASS |
| [TC-057](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-057) | every category has a distinct shared-brand marker and a visible selected variant | PASS |
| [TC-058](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-058) | offline POIs support bilingual search, category filters, priority and approved deduplication | PASS |
| [TC-059](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-059) | marker filtering and selection reuse data sources; clusters, camera targeting and cleanup work | PASS |

[MAN-11](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-11) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Space-to-island arrival, map layers, markers, search/filtering, details and provider fallbacks. Static/mock tests pass; field accuracy and real-device rendering NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
