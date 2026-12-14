# F-04 — Customer, vendor and administrator profiles

## Summary, purpose and importance

Provide role-specific profile display/editing and validated profile photos without allowing profile payloads to change permissions or credentials. Separate profile contracts give providers reusable application details without exposing staff fields to client edits.

**Implementation status:** Implemented.

**Roles:** Customer, vendor and super admin editing their own supported profile fields.

## Functional requirements

- [FR-04](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-04): Provide role-specific profile display/editing and validated profile photos without allowing profile payloads to change permissions or credentials.
- Enforce the specific rules in [VR-04](../04-Validation-and-Security/input-validation-catalog.md#vr-04) and expose the failure states described below.

## Preconditions and postconditions

**Before:** The correct role is signed in; Cloudinary is configured for photo uploads.

**After:** Allowed display fields or photo metadata are saved for the same account. Role, access and password are not editable through profile payloads.

## Step-by-step workflow

1. Open the account/vendor/admin profile screen.
2. Edit the fields supported for that role or choose/crop a profile image.
3. Submit to the role-specific profile endpoint; reload the saved profile.

## Business logic

Vendor profile defaults feed a copied application snapshot, not a live replacement of every business. Customer profile support centers on the account photo; it is not a general unrestricted account editor.

## Input validation rules

Admin name ≤100, title ≤100, contact ≤150, bio ≤1000. Vendor fields use the shared profileFields limits, category/type membership and email/website checks. Photo bytes must be supported PNG/JPEG/WebP and ≤3 MiB.

## Authorization checks

Profile handlers use authenticated account ID and role. Whitelisting drops attempted access/status changes.

## Error handling

400 invalid fields/images; 401/403 role boundaries; upload configuration/provider errors remain explicit and do not expose signed credentials.

## Database and storage operations

Updates role-specific account documents through updateAccount; photo metadata references Cloudinary role/entity folders. Vendor applications may embed vendorProfile snapshots.

## Implementation references

- [src/vendor/Profile.jsx](../../src/vendor/Profile.jsx)
- [src/super-admin/AdminProfile.jsx](../../src/super-admin/AdminProfile.jsx)
- [src/server/vendor-profile.js](../../src/server/vendor-profile.js)
- [src/server/admin-profile.js](../../src/server/admin-profile.js)
- [src/shared/panels/PictureUpload.jsx](../../src/shared/panels/PictureUpload.jsx)

## Relevant diagrams

- [D02 — Frontend component architecture](../05-Diagrams/D02-frontend-components.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D06 — Logical data flow and trust boundaries](../05-Diagrams/D06-data-flow-and-trust-boundaries.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-005](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-005) | admin profile edits allow personal details without changing access or credentials | PASS |
| [TC-006](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-006) | admin profile output exposes display fields only and supports older accounts | PASS |
| [TC-067](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-067) | portrait and landscape images crop centrally without distortion | PASS |
| [TC-068](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-068) | zoom and position remain inside source image boundaries | PASS |
| [TC-069](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-069) | client profile-picture endpoints require authentication | PASS |
| [TC-120](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-120) | profiles support drafts, validate details and discard privileged fields | PASS |
| [TC-121](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-121) | applications reuse saved details, permit overrides and preserve the review snapshot | PASS |

[MAN-04](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-04) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Role-specific editable profile fields and photo UI; vendor profile defaults feed applications. Live account edits NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
