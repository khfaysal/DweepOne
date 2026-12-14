# Teacher evaluation guide

DweepOne addresses fragmented island service discovery and coordination by connecting visitors, customers, local providers and administrators. The source demonstrates public information, moderated business listings, service requests, table reservations, mapping, reporting and content publishing. It does not establish measured tourism impact or a fully automated booking/payment ecosystem.

| Evaluation question | Evidence to open | What to verify |
| --- | --- | --- |
| What problem and stakeholders? | [Purpose and scope](../01-Project-Overview/purpose-scope-and-stakeholders.md) | Distinguish demonstrated capability from motivation/inferred benefit |
| How does the whole system work? | [D01 architecture](../05-Diagrams/D01-system-architecture.md) | Three panels, shared API/DB, external media/identity/maps |
| Why these technologies? | [Stack rationale](../01-Project-Overview/technology-stack-and-rationale.md) | Observable fit and tradeoffs, not invented author intent |
| What is implemented? | [Feature inventory](../99-Testing-and-Evidence/Planning-Archive/02-Feature-Inventory.md) and [feature chapters](../03-Feature-Guides/README.md) | Status and limitations for all 20 features |
| How are accounts protected? | [D07 session sequence](../05-Diagrams/D07-password-login-and-session-sequence.md) | Opaque hashed sessions, panel scope, server role/ownership checks |
| How does moderation affect users? | [D09 state machine](../05-Diagrams/D09-business-review-state-machine.md) | Approval and resubmission guards; public projection |
| Are bookings all the same? | [D04 ERD](../05-Diagrams/D04-identity-and-commerce-erd.md), [D11 tables](../05-Diagrams/D11-table-reservation-sequence.md) | Three separate models; pending tables do not hold capacity |
| How are APIs and DB structured? | [API matrix](../02-Database-and-API/API/route-and-authorization-matrix.md), [dictionary](../02-Database-and-API/Database/collection-dictionary.md) | 19 logical routes, 22 collections, logical references rather than SQL FKs |
| What validation exists? | [Validation catalog](../04-Validation-and-Security/input-validation-catalog.md) | Actual field limits, state transitions and failure responses |
| How was it tested? | [Test evidence](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md) | 117 suite PASS, five NOT RUN, one routing PASS, three builds PASS |
| What remains? | [Risk register](../04-Validation-and-Security/risks-limitations-and-unverified-assumptions.md), [backlog](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md) | Live/browser checks, historical GIS data and future workflows |

A useful verification exercise follows FR-09 → F-09 → table route/domain source → D11 → VR-09 → linked test case. Compare one passing overlap calculation with the skipped database integration case: they prove different things. Then follow FR-16 to show why uploading a draft photo and publishing it are separate operations.

Assess diagrams by the accompanying A–I explanations. Use-case and DFD pictures use Mermaid flowchart notation with explicit caveats; ERDs are logical MongoDB models. Parser success checks syntax, not visual layout or runtime correctness. No fabricated screen transaction or production record is needed to evaluate the architecture.
