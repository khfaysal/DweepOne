# Risks, limitations and unverified assumptions

Priorities are documentation recommendations, not incident reports or findings from penetration testing. No production compromise is asserted.

| ID | Priority | Observed gap | Implication | Requirements |
| --- | --- | --- | --- | --- |
| R-01 | High | Unauthenticated arrival increments and non-atomic scan/count writes | Counts can be manipulated or diverge after a partial failure; do not call them verified passengers. | FR-18 / FR-21 |
| R-02 | High | Five MongoDB integration tests skipped | Ownership, concurrency and transaction behavior need disposable-replica-set evidence. | FR-02, FR-03, FR-05, FR-08, FR-09 |
| R-03 | High | Public waste intake lacks demonstrated broad abuse controls | Contact/location intake can attract spam; grouped output is not a formal anonymity proof. | FR-14 / FR-22 |
| R-04 | Medium | No browser/device/accessibility execution in this pack | Build and fixture PASS cannot establish visual usability, offline operation or performance. | NFR-06, NFR-07 |
| R-05 | Medium | External Google/Cloudinary/map services not live-tested here | Configured code does not establish valid origins, credentials, CDN delivery or island coverage. | FR-03, FR-12, FR-16, FR-20 |
| R-06 | Medium | Historical GIS manifest empty | Comparison cannot demonstrate island change without licensed reviewed aligned snapshots. | FR-19 / FR-23 |
| R-07 | Medium | Three reservation models and limited admin directory | Support visibility is incomplete if users assume all requests share one ledger. | FR-07, FR-08, FR-09 / FR-24 |
| R-08 | Medium | Geography and SOS provenance has finite review dates | A static date or imported shape is not present-day field verification. | FR-11, FR-12, FR-13, FR-15 |
| R-09 | Medium | CDN/DB lifecycle is not globally atomic | Some orphan/retired media and publicly accessible draft URLs are possible; confirm cleanup and policy. | FR-16, FR-20 |
| R-10 | Medium | No documented retention/backup/restore SLA evidence | Long-lived reports, scans and audit records need explicit lifecycle decisions. | NFR-05, NFR-08 |

Owners are unassigned. Remediation proposals and acceptance criteria are in the [local issue backlog](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md). No mitigation was implemented during this documentation task. Assumptions requiring external confirmation include legal/licensing permission for historical images, current contact accuracy, deployment secrets, production database topology, recovery capability and device/network quality targets.
