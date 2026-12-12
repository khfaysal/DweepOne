# Terminology and evidence status

| Term | Meaning in this documentation |
| --- | --- |
| Client panel | Public visitor interface plus signed-in customer workflows |
| Vendor / owner of a business | Provider account; distinct from the super-admin owner |
| Super admin | Account role `super_admin`, refined by `owner`, `reviewer`, `support` or `collector` access |
| Operational booking | Vendor-managed record in `bookings`, linked to inventory |
| Service request | Customer record in `serviceRequests`; owner manually acknowledges availability |
| Table reservation | `tableReservations` record sharing the vendor's `restaurantTables` pool |
| Published photo history | Homepage carousel stored in `plasticLoopHistory`; internal legacy name retained |
| Historical GIS comparison | Reviewed, aligned map snapshots; currently empty manifest |
| Verified place | Place satisfying review/publication rules; not a blanket guarantee of all map accuracy |
| Arrival count | API-reported incoming count; not authenticated ticket or passenger evidence |

Implementation and verification are separate dimensions. **Implemented** means the source contains the workflow. **Partially implemented** means a meaningful requested end-to-end capability is incomplete. **Planned** means a recommendation, not shipped behavior. **Unverified** means an operational or data claim lacks evidence. Qualifiers in the inventory identify configuration and dataset dependencies.

**PASS** means the named executed check passed; **FAIL** means an executed check failed; **NOT RUN** means no execution evidence exists (including skipped integration tests); **BLOCKED** means a specific missing prerequisite prevents a proposed check. These are never interchangeable with implementation status.

IDs: `F-01`–`F-20` features, `FR-01`–`FR-20` current functional requirements, `FR-21`–`FR-24` proposed additions, `NFR-01`–`NFR-10` quality requirements, `VR-01`–`VR-20` validation groups, `D01`–`D17` diagrams, `TC-001`–`TC-123` existing checks, `MAN-01`–`MAN-20` proposed manual cases, and `ISS-01` onward local issue drafts.

Evidence is pinned to commit `6fcffe6085d65be37264d572ea2608a310d0faae`, reviewed 12 December 2026 (Asia/Dhaka). Future source changes require rechecking affected claims and traceability. No secret values or production records are part of this pack.
