# F-18 — SeaRoute QR arrival count and visitor display

## Summary, purpose and importance

Count eligible incoming submissions within the daily reporting window and display saved totals without representing them as verified tickets. A reporting-day counter communicates incoming submissions while its untrusted-input limitation remains explicit.

**Implementation status:** Implemented counter; partially implements a trusted passenger workflow.

**Roles:** Anonymous scanner/visitor; system maintainer.

## Functional requirements

- [FR-18](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-18): Count eligible incoming submissions within the daily reporting window and display saved totals without representing them as verified tickets.
- Enforce the specific rules in [VR-18](../04-Validation-and-Security/input-validation-catalog.md#vr-18) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Counter database is available; accepted scan occurs during the server-defined Bangladesh-time window.

**After:** Incoming accepted submission increments the date count, or ignored/duplicate/outside-hours response returns the current total.

## Step-by-step workflow

1. Generate/open the incoming arrival QR link or use the supported arrival action.
2. Validate direction and optional scan reference.
3. Calculate reporting day and accept only incoming open-window submissions.
4. Deduplicate a supplied ID, update the total and return next-update timing.

## Business logic

Window is 06:00–18:00 Bangladesh time, with the saved total retained until the following 06:00. Rollover selects a new date key rather than deleting records. Scan-ID insertion and count increment are separate writes.

## Input validation rules

Direction incoming/outgoing; default incoming. Optional scanId is 8–80 alphanumeric/underscore/hyphen characters. Outgoing and outside-hours scans do not increment.

## Authorization checks

The endpoint is public and lacks operator, issued-ticket or identity authorization. Origin validation is not a replacement for these missing trust checks.

## Error handling

400 invalid payload/direction/reference. Duplicate IDs yield counted=false and duplicate=true. Storage failure can leave scan registration/count inconsistent because writes are not atomic.

## Database and storage operations

seaRouteDailyCounts keyed by reporting date; seaRouteVisitorScans keyed by supplied scanId when present. No passenger identity, vessel manifest or return journey collection.

## Implementation references

- [src/client/src/SeaRoutePage.jsx](../../src/client/src/SeaRoutePage.jsx)
- [src/client/src/VisitorCount.jsx](../../src/client/src/VisitorCount.jsx)
- [src/shared/qr.js](../../src/shared/qr.js)
- [src/server/sea-route-visitors.js](../../src/server/sea-route-visitors.js)
- [src/server/routes/sea-route-visitors.js](../../src/server/routes/sea-route-visitors.js)

## Relevant diagrams

- [D05 — Geography, content and media logical ERD](../05-Diagrams/D05-geography-content-and-media-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D17 — Daily arrival reporting window](../05-Diagrams/D17-arrival-reporting-state-machine.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-087](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-087) | QR matrix generator produces valid finder, timing and version-7+ matrices | PASS |
| [TC-088](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-088) | incoming ship QR scans increment today count, ignore outgoing departures and deduplicate scanId | PASS |
| [TC-089](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-089) | scans open at 6 AM, close at 6 PM and saved totals roll over only at next 6 AM Bangladesh time | PASS |
| [TC-090](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-090) | scanPayload and sea-route-visitors route validate inputs and methods | PASS |

[MAN-18](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-18) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Incoming scans, optional ID deduplication and 06:00–18:00 window with next-morning rollover. No operator/ticket authentication; not verified unique arrivals, return tracking or ticket issuance. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
