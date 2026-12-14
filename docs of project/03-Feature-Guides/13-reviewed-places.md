# F-13 — OSM import, place submissions and geography review

## Summary, purpose and importance

Import or submit places as unverified records, require review before public verification and preserve provenance/ownership. The review workflow lets imported and provider-submitted places gain explicit provenance before public publication.

**Implementation status:** Implemented workflow; live approved dataset unverified.

**Roles:** Vendor owners; super admin owner/reviewer; public map readers; import operator.

## Functional requirements

- [FR-13](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-13): Import or submit places as unverified records, require review before public verification and preserve provenance/ownership.
- Enforce the specific rules in [VR-13](../04-Validation-and-Security/input-validation-catalog.md#vr-13) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Attributed input data or an owned approved business; reviewer access for approval; valid island geometry.

**After:** A draft/pending/approved record is saved according to the action; only verified approved places with eligible linked businesses enter the public projection.

## Step-by-step workflow

1. Import attributed OSM features in dry-run/apply workflow or submit a vendor location.
2. Check source IDs and nearby normalized names for duplicates; claim only an eligible unclaimed imported record.
3. Review coordinates, source, category and relevant operator evidence.
4. Approve with verification note/accuracy label, or return/reject/hide/suspend.

## Business logic

Importer refresh protects claimed/reviewed records. Review and linked business approval are independent gates. Public queries deduplicate and cap returned locations; data presence alone is not endorsement.

## Input validation rules

GeoJSON Point [longitude,latitude] inside island bounds; source name ≤120, HTTPS source/date, name ≤120, description ≤1500, position note ≤300; up to 4 credited images and 10 restrictions. Scuba requires linked business and operator/eligibility evidence.

## Authorization checks

Vendor must own an approved category-compatible business. Owner/reviewer may moderate; revisions and status guards protect concurrent review.

## Error handling

400 geometry/source/category errors; 403 permission; 409 duplicate, stale revision or unavailable review transition; 404 unavailable public details.

## Database and storage operations

places has geospatial/status indexes and partial unique business/source IDs. Review actions use transactions with adminAuditLogs; public reads join/filter approved businesses.

## Implementation references

- [src/server/places.js](../../src/server/places.js)
- [src/server/poiImport.js](../../src/server/poiImport.js)
- [src/server/routes/vendor-places.js](../../src/server/routes/vendor-places.js)
- [src/server/routes/admin-places.js](../../src/server/routes/admin-places.js)
- [scripts/import-island-pois.mjs](../../scripts/import-island-pois.mjs)
- [src/vendor/Places.jsx](../../src/vendor/Places.jsx)
- [src/super-admin/Places.jsx](../../src/super-admin/Places.jsx)

## Relevant diagrams

- [D05 — Geography, content and media logical ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D12 — Place import, ownership and review](../05-Diagrams/D12-place-import-and-review-activity.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D16 — Explorer providers, data and fallback](../05-Diagrams/D16-map-provider-and-data-fallback-flow.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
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
| [TC-070](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-070) | GeoJSON points, island bounds, provenance dates and categories are validated | PASS |
| [TC-071](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-071) | source ID and bilingual nearby names identify duplicate places | PASS |
| [TC-072](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-072) | vendor claim reuses an imported POI and requires an unclaimed current revision | PASS |
| [TC-073](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-073) | OSM refresh inserts drafts, is repeatable, and protects verified edits | PASS |
| [TC-074](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-074) | roles, ownership, business type and scuba review gates prevent self approval | PASS |
| [TC-075](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-075) | public projection hides unapproved or suspended businesses and private review fields | PASS |
| [TC-076](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-076) | public POI projection merges approved business places and verified OSM records without overlaps | PASS |
| [TC-077](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-077) | public and protected endpoints enforce methods and authentication before database access | PASS |
| [TC-082](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-082) | POI categories include named buildings and transport | PASS |
| [TC-083](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-083) | a polygon label stays inside a concave polygon | PASS |
| [TC-084](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-084) | collection rejects mainland points and overlapping OSM objects | PASS |
| [TC-085](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-085) | bilingual island names deduplicate an island node and its coastline | PASS |
| [TC-086](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-086) | published POIs remain attributed, unique, and within the reviewed coastlines | PASS |

[MAN-13](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-13) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Import drafts, duplicate checks/claims, owner submissions, reviewer verification and safe public projection. Source OSM records are not automatically endorsed businesses. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
