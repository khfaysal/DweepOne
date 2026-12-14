# Relationships, indexes and transaction boundaries

[database.js](../../../src/server/database.js) initializes requested indexes lazily per collection and retries initialization after a failure. It uses a pool size of five and a five-second server-selection timeout. These settings are code configuration, not throughput measurements. `transaction(work)` uses a MongoDB session and `withTransaction`; transaction-capable deployment is a prerequisite.

| Operation | Integrity mechanism | Important limit |
| --- | --- | --- |
| Account creation | Registry and role-detail inserts share a transaction; unique email indexes | Legacy records remain readable; login does not migrate them |
| Business edit/moderation | Ownership/status/revision filter; review audit in same transaction | General edit retains status; not automatic reapproval |
| Inventory booking | Business mutation serializes capacity calculation and booking write | Separate from customer service-request capacity |
| Service request creation/confirmation | Lock approved business via bookingRevision; unique customer/request ID; scoped revision transitions | Confirmation is vendor availability acknowledgement, not inventory allocation |
| Table settings/reservation/confirmation | Shared owner configuration write serializes overlapping checks | Pending requests do not hold tables; confirmation must recheck |
| Geography review | Revision/state condition and audit transaction | Import and source claims still need actual review |
| Historical photo publication | Conditional revision update; partial unique published slot | Cloudinary and MongoDB are separate systems; compensation is best effort |
| Arrival scan | Optional unique scan ID insert, followed by daily increment | Not one transaction; partial failure can leave mismatched count/dedup state |

A unique index is narrower than a complete business rule. `places` separately enforces optional businessId/sourceId uniqueness, while approximate name/distance duplicate detection remains application logic. Published history uniqueness applies only where `published:true`; draft slot reuse is possible. History publication is capped by validated slots 1–30 and the public query's limit.

TTL indexes remove expired sessions, auth attempts and Google challenges asynchronously. Authentication also checks expiry, so TTL cleanup timing does not define session validity. There is no declared TTL for arrival scans, reports, notices or audit logs in these modules.

Deletion is usually stateful: businesses/inventory mark deleted, notices/history unpublish and mark deleted, generic images archive. Guards against future confirmed commitments are domain-specific; do not assume a universal cascading delete across all three booking models. See [business route](../../../src/server/routes/businesses.js), [vendor route](../../../src/server/routes/vendor.js), [table route](../../../src/server/routes/table-reservations.js) and [service request route](../../../src/server/routes/service-requests.js).

Concurrent transaction behavior is an integration acceptance item. The five database cases did not execute in this audit; passing pure date/overlap calculations cannot prove deployment isolation.
