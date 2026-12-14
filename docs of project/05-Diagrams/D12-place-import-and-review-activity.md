# D12 — Place import, ownership and review

## A. Diagram Title

D12 — Place import, ownership and review.

## B. Brief Introduction

Unverified OSM records and vendor submissions converge on a reviewed public-place workflow.

## C. Purpose of the Diagram

Demonstrate that importing geographic data is not the same as approving a real service.

## D. Diagram

```mermaid
flowchart TD
  O[Attributed OSM GeoJSON] --> Validate[Validate IDs, dates and island geometry]
  Validate --> I[Imported unverified record]
  I --> Edit[Admin edits or prepares pending review]
  V[Vendor with approved business] --> Claim{Existing nearby imported place?}
  Claim -->|Yes and unclaimed| Pending[Claim as pending]
  Claim -->|No| Pending
  Edit --> Pending
  Pending --> R{Owner or reviewer verifies source and position?}
  R -->|Correction or rejection| Return[Feedback; no public publication]
  R -->|Verified and linked business approved| P[Approved place]
  P --> Query[Public projection and deduplication]
  Query --> Map[Explorer list and markers]
  P -->|Hide or suspend| Hidden[Not publicly returned]
```

## E. How the Diagram Works

1. The importer validates attributed source IDs and preserves already reviewed/claimed edits rather than overwriting them.
2. A vendor must own an approved matching business to submit or claim a location.
3. A reviewer validates evidence, geometry and optional scuba conditions; imported records need preparation for the review state.
4. Only publishable approved places and approved linked businesses reach the public map, with duplicates filtered.

## F. Importance to This Project

It separates a map label from evidence-backed public business publication.

## G. Relationship to the Actual Implementation

- [src/server/poiImport.js](../../src/server/poiImport.js)
- [src/server/places.js](../../src/server/places.js)
- [src/server/routes/vendor-places.js](../../src/server/routes/vendor-places.js)
- [src/server/routes/admin-places.js](../../src/server/routes/admin-places.js)
- [src/client/src/explorer/locationData.js](../../src/client/src/explorer/locationData.js)

Related features: [F-13](../03-Feature-Guides/13-reviewed-places.md).

## H. Validation and Verification

Duplicate/claim/import/public-projection tests pass with controlled data. No live import or real-world position verification was performed.

Related named checks: [TC-047](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-047), [TC-048](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-048), [TC-049](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-049), [TC-050](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-050), [TC-051](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-051), [TC-052](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-052). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Provenance and moderation, not import presence, determine public verification.
