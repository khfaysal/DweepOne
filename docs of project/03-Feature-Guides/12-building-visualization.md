# F-12 — Building layers and optional photorealistic views

## Summary, purpose and importance

Visualize building context with explicit height provenance and safe switching/cleanup of optional providers. Building layers improve spatial orientation, but distinguishing illustrative heights from surveyed data prevents false precision.

**Implementation status:** Partially implemented relative to a verified 3D reconstruction.

**Roles:** Visitors choosing building/provider layers; maintainers configuring reviewed model assets.

## Functional requirements

- [FR-12](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-12): Visualize building context with explicit height provenance and safe switching/cleanup of optional providers.
- Enforce the specific rules in [VR-12](../04-Validation-and-Security/input-validation-catalog.md#vr-12) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Valid local footprints exist; optional tiles/models require accessible assets, licensing and review metadata.

**After:** An enabled layer is visible or a fallback is retained; unloading does not leave duplicate/stale primitives.

## Step-by-step workflow

1. Enable building display and inspect the source/height basis.
2. Load local extrusions or attempt an available provider.
3. Optionally enable photorealistic mode; switch only after successful loading.
4. Disable or encounter a failure; restore base state and dispose resources.

## Business logic

Fallback illustrative height is 3 m; the checked-in footprint snapshot has 1,245 features. Models must avoid overlapping replacement areas. Tile visibility alone cannot prove textured island coverage.

## Input validation rules

Height provenance distinguishes surveyed/verified/OSM/floor estimates/unknown. Model URI/coordinates/placement, license/review and exclusion bounds are validated; path traversal and duplicate IDs are rejected.

## Authorization checks

Public viewing is read-only. Provider tokens are browser-visible asset credentials, not user login authorization. No public model-authoring endpoint was found.

## Error handling

Asset failure/cancellation restores the earlier map; late asynchronous results are discarded or destroyed. Missing approved models do not justify invented landmarks.

## Database and storage operations

Primarily browser Cesium resources and static configuration; no building-edit database operation.

## Implementation references

- [src/client/src/explorer/BuildingVisualization.jsx](../../src/client/src/explorer/BuildingVisualization.jsx)
- [src/client/src/explorer/buildingLayers.js](../../src/client/src/explorer/buildingLayers.js)
- [src/client/src/explorer/photorealisticMode.js](../../src/client/src/explorer/photorealisticMode.js)
- [src/client/src/explorer/landmarkModels.js](../../src/client/src/explorer/landmarkModels.js)

## Relevant diagrams

- [D16 — Explorer providers, data and fallback](../05-Diagrams/D16-map-provider-and-data-fallback-flow.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-009](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-009) | height provenance separates surveyed, verified, OSM tagged, floor estimates, and unknowns | PASS |
| [TC-010](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-010) | footprint preparation validates island coordinates, preserves holes and rejects duplicate geometry | PASS |
| [TC-011](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-011) | replacement bounds hide overlapping footprints even when OSM IDs differ | PASS |
| [TC-012](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-012) | published snapshot has 1245 estimated buildings; production has no invented landmark models | PASS |
| [TC-013](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-013) | landmark configuration refuses missing approval, bad placement, file traversal and overlapping models | PASS |
| [TC-014](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-014) | local buildings use terrain-relative bases and roofs, distance limits, holes and clean unload | PASS |
| [TC-015](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-015) | unloading during a pending footprint request cannot resurrect the layer | PASS |
| [TC-016](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-016) | Cesium access failure automatically falls back; sources are never simultaneously mounted | PASS |
| [TC-017](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-017) | successful Cesium source replaces footprints, respects distance and destroys its tileset on unload | PASS |
| [TC-018](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-018) | a late Cesium tileset is destroyed after the user unloads the pending layer | PASS |
| [TC-019](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-019) | model loader applies placement, waits for readiness and destroys cancelled or unloaded models | PASS |
| [TC-020](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-020) | missing model preserves existing footprints; successful model replaces them and unload restores them | PASS |
| [TC-063](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-063) | optional tiles replace the globe only after loading, retain attribution, and restore the base map | PASS |
| [TC-064](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-064) | asset failure keeps the current map visible; tile failure restores it | PASS |
| [TC-065](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-065) | late loading cannot activate after cancellation | PASS |
| [TC-066](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-066) | structured failures omit credentials and never render undefined | PASS |

[MAN-12](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-12) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Local estimated-height footprints and optional provider/model loaders exist. No claim of surveyed heights, approved landmark coverage or verified photorealistic availability. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
