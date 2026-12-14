# F-20 — Cloudinary media and image-registry maintenance

## Summary, purpose and importance

Store validated media through configured Cloudinary integration and support bounded image-registry maintenance without exposing credentials. Separating CDN media bytes from database metadata supports reuse and delivery while making lifecycle responsibilities explicit.

**Implementation status:** Implemented; live provider verification pending.

**Roles:** Authenticated profile/listing/content owners; separate image-maintenance token holder.

## Functional requirements

- [FR-20](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-20): Store validated media through configured Cloudinary integration and support bounded image-registry maintenance without exposing credentials.
- Enforce the specific rules in [VR-20](../04-Validation-and-Security/input-validation-catalog.md#vr-20) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Cloudinary server credentials; owning role/session or registry token as appropriate; valid supported file bytes.

**After:** Uploaded asset metadata is associated with its target, or registry metadata/archive state is changed under its own contract.

## Step-by-step workflow

1. Select a role-specific upload action or authorized image-registry maintenance operation.
2. Validate metadata/base64/size/type; compute content digest where used.
3. Upload to the appropriate folder, validate returned metadata and persist references.
4. Serve public CDN URLs; handle replacement/archive/delete behavior specific to the caller.

## Business logic

Not every upload enters images: profiles/listings/history store references in their own records. Registry DELETE archives metadata and is not necessarily CDN deletion. Hero-video generation/upload is an offline maintenance script, not an in-browser editor.

## Input validation rules

Image bytes ≤3 MiB and recognized PNG/JPEG/WebP headers; canonical base64 where required. Registry name ≤100, category ≤80, altText ≤500; IDs are SHA-256-shaped 64 hex characters.

## Authorization checks

Profile/vendor/history uploads use role/ownership gates. Generic registry writes compare Authorization: Bearer IMAGE_ADMIN_TOKEN; GET reads nonarchived metadata publicly.

## Error handling

400 malformed media; registry 401 missing token and 405 method restrictions. Shared upload code distinguishes missing config, provider auth/capacity and other failure without logging raw signed errors.

## Database and storage operations

Cloudinary bytes plus images or entity-specific metadata. Vendor galleries cap at ten photos; role/entity folders isolate names. Registry migration defaults to inventory/dry-run unless apply is requested.

## Implementation references

- [src/server/images.js](../../src/server/images.js)
- [src/server/routes/images.js](../../src/server/routes/images.js)
- [src/server/media-folders.js](../../src/server/media-folders.js)
- [scripts/migrate-images.js](../../scripts/migrate-images.js)
- [scripts/upload-hero-video.mjs](../../scripts/upload-hero-video.mjs)

## Relevant diagrams

- [D01 — System architecture](../05-Diagrams/D01-system-architecture.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D05 — Geography, content and media logical ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D06 — Logical data flow and trust boundaries](../05-Diagrams/D06-data-flow-and-trust-boundaries.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D14 — Photo and travel-notice publication](../05-Diagrams/D14-content-publication-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-040](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-040) | image upload errors distinguish configuration, credentials and provider failures without leaking secrets | PASS |
| [TC-041](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-041) | successful uploads retain their metadata and malformed provider responses are rejected | PASS |
| [TC-042](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-042) | accepts decorative alt text and bounds editable metadata | PASS |
| [TC-043](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-043) | recognizes supported headers and rejects oversized or unsupported files | PASS |
| [TC-044](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-044) | rejects malformed requests before accessing external services | PASS |
| [TC-062](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-062) | dry run inventories references and duplicate bytes without changing the manifest | PASS |
| [TC-096](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-096) | account roles have separate collections and the shared identity index excludes credentials | PASS |
| [TC-097](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-097) | profile and service media paths isolate role, owner and business | PASS |
| [TC-098](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-098) | profile themes retain existing categories and map new types to supported applications | PASS |

[MAN-20](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-20) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Bounded image uploads, role/entity folders, public metadata reads and separate token-protected registry writes. CDN assets are not necessarily access-controlled drafts; audit performed no uploads or migrations. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
