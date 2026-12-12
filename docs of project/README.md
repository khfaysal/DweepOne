# DweepOne — project documentation

Source-based documentation for the existing Saint Martin application, prepared for university evaluation and developer review. **Approved generation is complete; human acceptance and integration remain.** No application functionality was changed.

> **Later change — T-056:** The admin carousel now supports photo + tagline → Publish and a compact photo list. This report below preserves its audited baseline; see [current carousel notes](../docs/plasticloop-geography.md) for the updated workflow.

Snapshot: `6fcffe6085d65be37264d572ea2608a310d0faae`, existing `dev` branch; reviewed 12 December 2026 (Asia/Dhaka). The pack documents **20 features, 17 explained Mermaid diagrams, 22 MongoDB collections, 19 logical API handlers, 24 functional requirements (20 current and four proposed), ten quality requirements and 11 local issue drafts**.

## Read the report

1. [Audit and approved plan](00-Planning/README.md)
2. [Project overview](01-Project-Overview/README.md)
3. [Requirements and traceability](02-Requirements/README.md)
4. [Architecture](03-Architecture/README.md)
5. [Database model](04-Database/README.md)
6. [API reference](05-API-Documentation/README.md)
7. [Feature documentation](06-Feature-Documentation/README.md)
8. [Validation and security](07-Validation-and-Security/README.md)
9. [Testing and quality assurance](08-Testing-and-QA/README.md)
10. [Project management](09-Project-Management/README.md)
11. [Academic presentation](10-Academic-Presentation/README.md)
12. [Explained diagrams](11-Diagrams/README.md)

## Verification and remaining work

The existing suite recorded **117 PASS, zero FAIL and five skipped/NOT RUN** out of 122 cases. The separate panel-routing test passed; all three production panel builds passed. Source stayed unchanged during full documentation generation, so those audit logs were reused. The [quality report](08-Testing-and-QA/documentation-quality-report.md) records final link/traceability and Mermaid syntax checks.

Live database integration, Google sign-in, Cloudinary publishing, provider coverage and browser/accessibility/offline checks remain unverified. The GIS historical comparison lacks its reviewed aligned imagery dataset; this is separate from the admin-managed homepage photo carousel. No measured performance, uptime or security certification is claimed.

For evaluation, start with the [teacher guide](10-Academic-Presentation/teacher-evaluation-guide.md), then follow one [requirement-to-test chain](02-Requirements/requirements-traceability-matrix.md). For uploading photos, see [where the image and metadata go](05-API-Documentation/geography-environment-and-content-api.md#historical-photo-publication).

All task artifacts are inside this exact folder. Existing source/legacy documentation, database records and remote GitHub Issues/Projects were preserved. No commit or push was made. [Coordination and handoff](09-Project-Management/documentation-work-tracker.md) records what is ready for review.
