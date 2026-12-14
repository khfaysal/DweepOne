# D14 — Photo and travel-notice publication

## A. Diagram Title

D14 — Photo and travel-notice publication.

## B. Brief Introduction

Both content types have owner-controlled draft/public states, but only photo history uploads binary media.

## C. Purpose of the Diagram

Explain what visitors can see after publication and preserve the differing upload and text-validation paths.

## D. Diagram

```mermaid
sequenceDiagram
  actor O as Super admin owner
  participant API as Content handler
  participant CDN as Cloudinary
  participant DB as MongoDB
  actor P as Public visitor
  O->>API: Create draft
  API->>API: Verify owner and validate fields
  alt Historical photo
    API->>CDN: Upload validated image
    CDN-->>API: Asset URL and metadata
    API->>DB: Insert unpublished photo record
  else Travel notice
    API->>DB: Insert unpublished text record
  end
  API-->>O: Draft saved
  O->>API: Publish with current revision
  API->>DB: Guard revision, set published true
  API-->>O: Saved or conflict
  P->>API: Anonymous GET published content
  API->>DB: Filter published and not deleted
  API-->>P: Public display fields
  O->>API: Unpublish or delete with revision
  API->>DB: Remove from published selection
```

## E. How the Diagram Works

1. Owner authorization precedes database content management.
2. Photo creation validates bytes and metadata, uploads to Cloudinary and inserts a draft; notices insert validated text directly.
3. Publication uses optimistic revisions; photo slots also have a published-only uniqueness constraint.
4. Anonymous reads return public fields. Unpublish removes the record from selection; photo deletion additionally attempts asset cleanup.

## F. Importance to This Project

It clarifies that upload alone does not publish a carousel slide and that CDN URL access is not equivalent to a private authenticated asset.

## G. Relationship to the Actual Implementation

- [src/server/routes/admin-plasticloop-history.js](../../src/server/routes/admin-plasticloop-history.js)
- [src/server/plasticloop-history.js](../../src/server/plasticloop-history.js)
- [src/server/routes/admin-travel-notices.js](../../src/server/routes/admin-travel-notices.js)
- [src/server/travel-notices.js](../../src/server/travel-notices.js)

Related features: [F-16](../03-Feature-Guides/16-historical-photo-carousel.md), [F-17](../03-Feature-Guides/17-travel-notices.md).

## H. Validation and Verification

History validation/query and mocked notice lifecycle tests pass. Live media upload/publication and browser rotation are NOT RUN. Text notices and photo records do not share identical schema or cleanup behavior.

Related named checks: [TC-078](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-078), [TC-079](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-079), [TC-080](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-080), [TC-081](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-081), [TC-106](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-106), [TC-107](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-107). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Publication is an explicit owner decision after draft creation.
