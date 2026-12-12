# D16 — Explorer providers, data and fallback

## A. Diagram Title

D16 — Explorer providers, data and fallback.

## B. Brief Introduction

The Explorer combines optional remote providers with local geographic layers and reviewed locations.

## C. Purpose of the Diagram

Explain failure recovery and why provider success does not prove geographic coverage or field accuracy.

## D. Diagram

```mermaid
flowchart TD
  Start[Open Island Explorer] --> Base[Create viewer and arrival camera]
  Base --> Token{Configured ion access?}
  Token -->|Yes| Remote[Attempt imagery and terrain]
  Token -->|No or provider failure| Local[OSM or bundled fallback and ellipsoid]
  Remote --> Layers[Load local coastlines, paths and buildings]
  Local --> Layers
  Layers --> Places[Reviewed API locations plus labeled local POI context]
  Layers --> Optional{Enable optional photorealistic mode?}
  Optional -->|Yes| Load[Load tiles without losing base view]
  Load -->|Ready and current request| Show[Show tiles; hide replaced base]
  Load -->|Error or cancelled| Restore[Restore previous base and clean resources]
  Show -->|Disable or later failure| Restore
  Places --> Filter[Search, categories, markers and details]
```

## E. How the Diagram Works

1. Base layers and camera are initialized before optional enhanced providers.
2. Imagery/terrain failures retain or restore an available map rather than asserting provider coverage.
3. Local OSM data is labeled separately from reviewed API places.
4. Optional tiles/models use cancellation and disposal guards; enabling a feature late must not resurrect an unloaded layer.

## F. Importance to This Project

This links resilience tests to user-visible behavior and preserves the distinction between appearance and verified geospatial truth.

## G. Relationship to the Actual Implementation

- [src/client/src/explorer/CesiumViewer.jsx](../../src/client/src/explorer/CesiumViewer.jsx)
- [src/client/src/explorer/photorealisticMode.js](../../src/client/src/explorer/photorealisticMode.js)
- [src/client/src/explorer/buildingLayers.js](../../src/client/src/explorer/buildingLayers.js)
- [src/client/src/explorer/locationData.js](../../src/client/src/explorer/locationData.js)

Related features: [F-11](../06-Feature-Documentation/11-island-explorer.md), [F-12](../06-Feature-Documentation/12-building-visualization.md), [F-13](../06-Feature-Documentation/13-reviewed-places.md).

## H. Validation and Verification

Provider fallback, cancellation, building unload and location contract tests pass using controlled viewers. Actual WebGL performance and provider coverage are NOT RUN.

Related named checks: [TC-007](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-007), [TC-008](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-008), [TC-009](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-009), [TC-010](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-010), [TC-011](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-011), [TC-012](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-012). See the [QA report](../08-Testing-and-QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Fallback keeps exploration usable without promoting unverified data or coverage.
