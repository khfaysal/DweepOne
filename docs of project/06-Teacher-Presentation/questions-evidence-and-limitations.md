# Viva questions, evidence and limitations

| Likely question | Concise defensible answer | Evidence |
| --- | --- | --- |
| Is this one app or three? | Three browser entries share domain code, backend routes and persistence. | [D01](../05-Diagrams/D01-system-architecture.md) |
| Do you use JWT sessions? | Ordinary sessions use opaque random tokens; only hashes are stored. Google supplies an ID token for identity verification. | [F-02](../03-Feature-Guides/02-accounts-and-sessions.md), [F-03](../03-Feature-Guides/03-google-sign-in.md) |
| Why is hiding an admin menu insufficient? | The server independently checks role, access, ownership and record state. | [Security](../04-Validation-and-Security/authentication-authorization-and-data-exposure.md) |
| How do you stop double-booked tables? | Confirmed overlaps are rechecked while transactions serialize writes through an owner-level table configuration. Live concurrency integration remains unexecuted here. | [D11](../05-Diagrams/D11-table-reservation-sequence.md) |
| Does a pending request reserve inventory? | Generic requests rely on manual provider availability acknowledgement; pending table requests do not hold tables. Operational inventory bookings are separate. | [F-07](../03-Feature-Guides/07-vendor-inventory-bookings.md), [F-08](../03-Feature-Guides/08-client-service-requests.md) |
| Where do admin photos go? | Cloudinary holds bytes; plasticLoopHistory stores URL/metadata/state. Published rows feed the public homepage carousel. | [F-16](../03-Feature-Guides/16-historical-photo-carousel.md) |
| Can visitors read notices without login? | Yes. Public GET returns published notices; owner management remains protected. | [F-17](../03-Feature-Guides/17-travel-notices.md) |
| Is historical comparison complete? | The photo carousel works through its content workflow. GIS historical comparison still needs at least three reviewed aligned licensed images. | [F-19](../03-Feature-Guides/19-historical-map-comparison.md) |
| Is the map geographically authoritative? | Reviewed places carry provenance, but imported points, illustrative heights and provider configuration are not field-survey guarantees. | [F-12](../03-Feature-Guides/12-building-visualization.md), [F-13](../03-Feature-Guides/13-reviewed-places.md) |
| Are waste reporters publicly identifiable? | Public output omits contacts and coarsens/suppresses groups; precise access is restricted. Formal anonymity and retention still need review. | [D13](../05-Diagrams/D13-waste-privacy-and-assignment-flow.md) |
| Is the arrival counter trusted ticket data? | No. The endpoint lacks operator authentication and optional deduplication is not atomic with counting. | [F-18](../03-Feature-Guides/18-arrival-counter.md) |
| Does SOS dispatch help? | It displays dated contact/facility information and fallback caches; no dispatch is implemented. | [F-15](../03-Feature-Guides/15-island-sos.md) |
| Did every test pass? | 117 of 122 suite checks passed; five were skipped. A separate routing check passed. All panel builds passed. No live/browser certification is implied. | [QA strategy](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md) |
| What would you improve first? | Obtain isolated integration/browser evidence, then address trust/privacy and incomplete data/workflow boundaries according to agreed priorities. | [Issues](../90-Developer-Reference/Project-Management/proposed-issue-backlog.md) |

Do not claim measured speed, uptime, security certification, payment support, verified passenger counts, current emergency-contact accuracy or completed waste collection without new evidence. The strongest answer identifies the current mechanism, its test scope and the remaining operational check.
