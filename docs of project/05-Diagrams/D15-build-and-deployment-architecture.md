# D15 — Local development and built deployment

## A. Diagram Title

D15 — Local development and built deployment.

## B. Brief Introduction

One repository builds three web entry points with shared server handlers.

## C. Purpose of the Diagram

Map local ports and production path rewrites to avoid describing each logical endpoint as a separate service.

## D. Diagram

```mermaid
flowchart TB
  Source[React sources and shared modules] --> Build[Vite build-panels.js]
  Build --> Dist[dist: client root, vendor and admin assets]
  Dist --> Hosting[Configured Vercel static hosting]
  Hosting --> Entry[12 API entry files]
  Entry --> Route[19 logical route handlers via dispatchers]
  Route --> DB[(MongoDB)]
  Route --> CDN[Cloudinary]
  subgraph Local[Local development alternative]
    Ports[Client 5173 / vendor 5174 / admin 5175] --> Adapter[Vite local-api adapter]
    Adapter --> Route
  end
  Config[vercel.json rewrites] --> Hosting
  Config --> Entry
```

## E. How the Diagram Works

1. The build script compiles the client first, then vendor and admin into subdirectories.
2. Built links use same-origin panel paths; local panel configurations use separate ports.
3. Rewrite aliases route notices, PlasticLoop and service requests through existing API dispatchers.
4. Both development and deployment execute the same domain handlers; the local server is an adapter, not the production architecture.

## F. Importance to This Project

This gives teachers reproducible entry points and a realistic deployment topology without asserting that a successful build deployed anything.

## G. Relationship to the Actual Implementation

- [scripts/build-panels.js](../../scripts/build-panels.js)
- [scripts/panel-config.js](../../scripts/panel-config.js)
- [scripts/local-api.js](../../scripts/local-api.js)
- [vercel.json](../../vercel.json)
- [api/admin.js](../../api/admin.js)
- [api/plasticloop.js](../../api/plasticloop.js)
- [api/table-reservations.js](../../api/table-reservations.js)

Related features: [F-01](../03-Feature-Guides/01-visitor-homepage.md), [F-10](../03-Feature-Guides/10-admin-governance.md), [F-20](../03-Feature-Guides/20-media-storage.md).

## H. Validation and Verification

Production build and TC-123 pass locally. The routing-budget test checks the configured 12-entry grouping. Live deployment, secrets configuration and provider connectivity were not tested.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Three frontend builds and multiplexed API entry points share one application backend.
