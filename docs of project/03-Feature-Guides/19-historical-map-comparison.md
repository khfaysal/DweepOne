# F-19 — Reviewed historical map comparison

## Summary, purpose and importance

Enable historical map comparison only when a minimum reviewed, aligned source dataset passes validation. The comparison viewer is designed to compare aligned dated imagery; the missing reviewed dataset is a real acceptance prerequisite.

**Implementation status:** Partially implemented; required data absent.

**Roles:** Public Explorer visitor; maintainers of reviewed historical datasets.

## Functional requirements

- [FR-19](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-19): Enable historical map comparison only when a minimum reviewed, aligned source dataset passes validation.
- Enforce the specific rules in [VR-19](../04-Validation-and-Security/input-validation-catalog.md#vr-19) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Three or more approved snapshots with matching geometry/dimensions/provenance; current checked-in manifest has none.

**After:** A ready comparison is returned for valid data, or an honest pending/invalid state prevents unsupported comparison.

## Step-by-step workflow

1. Load history/manifest.json from the Explorer.
2. Filter approved snapshots and require at least three.
3. Validate matching bounds, CRS, dimensions, source/license/review and dates.
4. Display accepted snapshots in acquisition-date order, or show the pending/error state.

## Business logic

This GIS comparison is independent of the owner-uploaded homepage carousel. Ordinary archival photographs do not satisfy alignment or support measured shoreline/plastic-causation conclusions.

## Input validation rules

Version 1; unique IDs; real dated acquisitions/reviews; HTTPS source; license/limitations; EPSG:4326 and aligned=true; identical dimensions/bounds inside the island area; constrained local image paths.

## Authorization checks

Public reading only. No admin publishing API for this manifest is established; maintainers curate source-controlled data.

## Error handling

Fewer than three reviewed snapshots yields pending, while malformed approved inputs throw validation errors. Current ready-state demonstration is BLOCKED by absent reviewed data.

## Database and storage operations

Static history manifest and associated local images; no use of plasticLoopHistory collection.

## Implementation references

- [src/client/src/explorer/HistoricalComparison.jsx](../../src/client/src/explorer/HistoricalComparison.jsx)
- [src/client/src/explorer/historicalData.js](../../src/client/src/explorer/historicalData.js)
- [src/client/public/history/manifest.json](../../src/client/public/history/manifest.json)

## Relevant diagrams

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

[MAN-19](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-19) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Viewer and provenance/alignment checks exist; checked-in snapshots array is empty. Requires three reviewed aligned snapshots. Distinct from the homepage photo carousel; shoreline analytics not demonstrated. Three or more approved snapshots with matching geometry/dimensions/provenance; current checked-in manifest has none.

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
