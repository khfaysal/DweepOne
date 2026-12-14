# Privacy, retention and migration boundaries

Private account, guest and reporter information is stored server-side. Public APIs use feature-specific projections. Waste publication additionally groups coordinates into 0.01-degree cells, omits groups below three reports and only enables density when totals reach 30 across at least five groups. These rules reduce exposure but are not a formal anonymity proof.

| Data family | Existing lifecycle | Unverified or absent policy |
| --- | --- | --- |
| Sessions/attempts/challenges | Explicit expiry with TTL cleanup | Operational cleanup timing not measured |
| Accounts | Disabled state/epoch; legacy role-storage fallback | Retention, erasure and audit policy not established here |
| Bookings/requests/tables | Status transitions and scoped reads | No general retention/purge schedule demonstrated |
| Waste contact/location | Precise access restricted; public aggregation | Contact retention, completion evidence and removal policy need decisions |
| Photos/notices | Draft/published/deleted states; photo asset retirement retries | Draft CDN URL confidentiality and deletion completeness need live checks |
| Generic images | Archive removes from public API | Archive does not necessarily destroy CDN bytes |
| Arrival scans/audit | Persisted records; no TTL in declarations | Retention and recovery policy remains unspecified |

The [account storage module](../../../src/server/account-storage.js) supports old users records until an explicit migration. Documentation generation performs no migration, seeding or production query. Image migration and admin-creation scripts are operational tools, not safe read-only verification commands; they were not run as part of this stage.

Source references: [wasteMap.js](../../../src/server/wasteMap.js), [history route](../../../src/server/routes/admin-plasticloop-history.js), [images route](../../../src/server/routes/images.js), [arrival module](../../../src/server/sea-route-visitors.js). Proposed policy and recovery work belongs in the [backlog](../../90-Developer-Reference/Project-Management/proposed-issue-backlog.md). Never include real passwords, tokens, contacts or database URLs in evaluation evidence.
