# D01 — System architecture

## A. Diagram Title

D01 — System architecture.

## B. Brief Introduction

DweepOne serves visitors, providers and administrators through three React applications sharing one API and persistence layer.

## C. Purpose of the Diagram

Identify where business rules execute and distinguish browser-to-CDN traffic from protected database operations.

## D. Diagram

```mermaid
flowchart LR
  subgraph Browser[Browser applications]
    C[Client React panel]
    V[Vendor React panel]
    A[Super admin React panel]
  end
  C -->|JSON and panel cookie| API[Node API handlers]
  V -->|JSON and panel cookie| API
  A -->|JSON and panel cookie| API
  API --> DB[(MongoDB collections)]
  API -->|Image upload| CDN[Cloudinary]
  C -->|Media delivery| CDN
  V -->|Media delivery| CDN
  A -->|Media delivery| CDN
  C --> GIS[Cesium ion and OSM providers]
  C --> Local[Bundled geography and SOS data]
  C --> GISign[Google Identity Services]
  GISign -->|ID token via client| API
  API -->|Verify token| Google[Google token certificates]
```

## E. How the Diagram Works

1. React panels send same-origin API requests in the built deployment; the panel header selects the session context.
2. The server validates the caller and domain rules before reading or updating MongoDB.
3. Uploads go through server-side Cloudinary credentials; browsers subsequently load media from the CDN.
4. Explorer and SOS also use browser-loaded provider/static data; they do not route every map tile through MongoDB.

## F. Importance to This Project

Teachers can distinguish presentation, trusted application logic and external-service dependencies instead of treating every feature as a single page.

## G. Relationship to the Actual Implementation

- [src/client/src/main.jsx](../../src/client/src/main.jsx)
- [src/vendor/main.jsx](../../src/vendor/main.jsx)
- [src/super-admin/main.jsx](../../src/super-admin/main.jsx)
- [src/server/database.js](../../src/server/database.js)
- [src/server/images.js](../../src/server/images.js)
- [src/server/google-auth.js](../../src/server/google-auth.js)

Related features: [F-01](../03-Feature-Guides/01-visitor-homepage.md), [F-02](../03-Feature-Guides/02-accounts-and-sessions.md), [F-11](../03-Feature-Guides/11-island-explorer.md), [F-20](../03-Feature-Guides/20-media-storage.md).

## H. Validation and Verification

The three-panel build and TC-123 routing check pass. Provider availability, database transactions and browser rendering are separate checks, not consequences of this build.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-007](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-007), [TC-008](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-008). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

One shared backend supports three panels; media and mapping have additional delivery paths.
