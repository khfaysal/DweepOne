# F-16 — Saint Martin Through the Years photo publishing

> **13 December update:** The following chapter preserves the earlier audit. Current code adds photo + tagline publication, optional source, inline editing, and two-second rotation (`historySlideInterval = 2000`). See [current carousel notes](../../docs/plasticloop-geography.md). Earlier six-second descriptions below are historical.

## Summary, purpose and importance

Let owners upload historical photos as drafts and publish a chronological public carousel with controllable automatic rotation. An owner-managed chronological archive gives visitors a visual account of island change using attributed photographs.

**Implementation status:** Implemented.

**Roles:** Super admin owner; anonymous and signed-in visitors.

## Functional requirements

- [FR-16](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-16): Let owners upload historical photos as drafts and publish a chronological public carousel with controllable automatic rotation.
- Enforce the specific rules in [VR-16](../04-Validation-and-Security/input-validation-catalog.md#vr-16) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Owner session and configured MongoDB/Cloudinary for uploads; administrator supplies sourced photos rather than fabricated history.

**After:** Draft remains excluded from public selection until published; public slides are ordered by year/slot and rotate when eligible.

## Step-by-step workflow

1. Open Admin Home → Add carousel photos or Island history.
2. Choose image, year, title, caption, source, optional exact date and slot; upload draft.
3. Review and publish; later edit/replace/unpublish/delete using the latest revision.
4. Visitors load the archive; slides advance every six seconds, with pause/manual controls and motion/accessibility gates.

## Business logic

Thirty published slots are supported, unique among published records. Slots order photos within the same year. Public selection excludes deleted/unpublished records. Draft exclusion is not authenticated CDN privacy.

## Input validation rules

Year 1850–current UTC year; slot integer 1–30; optional real photo date must match year and not be future. Title ≤120, description ≤1200, source ≤300. JPEG/PNG/WebP and ≤3 MiB.

## Authorization checks

Owner-only management endpoint; public GET is anonymous. Revision checks reject stale edits; published-slot collisions return conflict.

## Error handling

400 invalid metadata/bytes, 401/403 management auth, 409 stale/slot conflict. Upload/DB failures and retired asset cleanup need separate handling. UI distinguishes loading/empty/error/image failure.

## Database and storage operations

plasticLoopHistory metadata plus Cloudinary IDs/URLs. Create uploads then inserts draft; replacement/deletion attempts old asset cleanup and retains retry metadata when needed.

## Implementation references

- [src/client/src/PlasticLoopHistory.jsx](../../src/client/src/PlasticLoopHistory.jsx)
- [src/super-admin/PlasticLoopHistory.jsx](../../src/super-admin/PlasticLoopHistory.jsx)
- [src/server/plasticloop-history.js](../../src/server/plasticloop-history.js)
- [src/server/routes/admin-plasticloop-history.js](../../src/server/routes/admin-plasticloop-history.js)
- [src/shared/island-history.js](../../src/shared/island-history.js)

## Relevant diagrams

- [D05 — Geography, content and media logical ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D14 — Photo and travel-notice publication](../05-Diagrams/D14-content-publication-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-078](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-078) | historical metadata and image bytes reject invalid dates, slots and formats | PASS |
| [TC-079](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-079) | published carousel returns up to 30 published entries in chronological order | PASS |
| [TC-080](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-080) | historical endpoints enforce method and super admin session before database access | PASS |
| [TC-081](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-081) | older photos may specify only a known year without inventing an exact date | PASS |

[MAN-16](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-16) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Owner upload/draft/edit/publish/unpublish/delete, up to 30 chronological photos and six-second public carousel. Live upload, actual archive contents and browser rotation NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
