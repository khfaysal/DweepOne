# D06 — Logical data flow and trust boundaries

## A. Diagram Title

D06 — Logical data flow and trust boundaries.

## B. Brief Introduction

This level-1 logical DFD uses labeled Mermaid processes and stores rather than formal Yourdon symbols.

## C. Purpose of the Diagram

Explain where untrusted browser input becomes validated data and how private records become public responses.

## D. Diagram

```mermaid
flowchart LR
  E1[Visitor or signed-in browser] -->|JSON, cookies, uploads| P1[P1: Method, body and origin checks]
  P1 --> P2[P2: Session, role and ownership checks]
  P1 -->|Explicit public routes| P3[P3: Domain validation]
  P2 --> P3
  P3 -->|Validated mutations| D1[(D1: MongoDB)]
  P3 -->|Image bytes| P4[P4: Media upload]
  P4 --> D2[(D2: Cloudinary assets)]
  P4 -->|Metadata| D1
  D1 --> P5[P5: Public projection or private scope]
  P5 -->|Filtered JSON| E1
  D2 -->|Public CDN media URL| E1
  E2[Maintenance token holder] --> P6[P6: Separate image registry authorization]
  P6 --> D1
  P6 --> P4
```

## E. How the Diagram Works

1. POST input receives method/content-type/origin checks in the common endpoint wrapper.
2. Protected paths then resolve a session and apply role/ownership constraints; anonymous routes still need domain validation.
3. Image bytes are validated before upload; MongoDB stores metadata/references.
4. Public output removes private fields or aggregates eligible data; private output scopes records by authenticated identity.

## F. Importance to This Project

Trust-boundary reasoning explains why a valid session alone cannot authorize another vendor’s record and why public waste data needs a different projection.

## G. Relationship to the Actual Implementation

- [src/server/http.js](../../src/server/http.js)
- [src/server/auth.js](../../src/server/auth.js)
- [src/server/routes/service-requests.js](../../src/server/routes/service-requests.js)
- [src/server/wasteMap.js](../../src/server/wasteMap.js)
- [src/server/routes/images.js](../../src/server/routes/images.js)

Related features: [F-02](../03-Feature-Guides/02-accounts-and-sessions.md), [F-08](../03-Feature-Guides/08-client-service-requests.md), [F-14](../03-Feature-Guides/14-plasticloop.md), [F-20](../03-Feature-Guides/20-media-storage.md).

## H. Validation and Verification

Unauthorized/malformed request tests pass. Origin checks are a browser-write defense, not caller identity, and the image registry has a separate authorization contract.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023), [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Validation, authorization and publication filtering are separate controls.
