# Backend and data boundaries

HTTP route modules validate methods and input, identify the caller where required, then invoke domain/storage helpers. MongoDB is accessed from Node code; browsers receive projections and never database credentials. [D06](../../05-Diagrams/D06-data-flow-and-trust-boundaries.md) is a logical DFD rendered with Mermaid flowchart notation.

The shared [endpoint wrapper](../../../src/server/http.js) adds no-store caching, validates JSON POSTs, rejects explicit cross-origin browser writes and returns controlled errors. Non-browser clients can omit Origin: that check is not authentication. The [images handler](../../../src/server/routes/images.js) has its own maintenance-token contract, so its error/header behavior is documented separately.

[database.js](../../../src/server/database.js) caches collection initialization and requested indexes and supplies MongoDB sessions for transactions. There is no SQL schema or ORM. Runtime helpers enforce types, ownership and state transitions. Transaction-capable MongoDB is necessary for paths that group writes; standalone or unavailable storage cannot prove those paths work.

Three persisted reservation concepts intentionally differ. `bookings` allocates vendor inventory and captures totals; `serviceRequests` records customer-provider coordination; `tableReservations` shares an owner-level table configuration and rechecks confirmed overlaps. Do not join them into one implied capacity ledger.

Cloudinary upload and database update cross different systems. History implements compensation and retirement retry metadata, but no global distributed transaction exists. Google verifies ID tokens through its library before resolving client identity. Map providers and CDN assets can be fetched directly by browsers; data origin and coverage remain separate from application authentication.

Live API, database, media and identity verification is still required in an isolated configured environment. Current evidence is in the [test catalog](../../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md), with explicit skips rather than inferred integration success.
