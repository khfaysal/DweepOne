# D17 — Daily arrival reporting window

## A. Diagram Title

D17 — Daily arrival reporting window.

## B. Brief Introduction

The counter uses a reporting day beginning at 06:00 Bangladesh time, not midnight.

## C. Purpose of the Diagram

Explain scan acceptance, retained totals and the next reporting day without calling counts verified passengers.

## D. Diagram

```mermaid
stateDiagram-v2
  [*] --> Open: reporting day reaches 06:00
  Open --> Open: incoming valid new scan increments
  Open --> Open: outgoing or duplicate does not increment
  Open --> Retained: clock reaches 18:00
  Retained --> Retained: scans do not increment
  Retained --> Open: next 06:00 selects new date key
  note right of Open
    Optional scan ID deduplicates submissions.
    No authenticated ticket or vessel check.
  end note
  note right of Retained
    Previous reporting day total remains visible.
    Existing database records are not deleted.
  end note
```

## E. How the Diagram Works

1. The reporting date is computed by shifting the Dhaka date boundary to 06:00.
2. Incoming scans during the open window increment the current date document; a supplied duplicate scan ID is ignored.
3. At 18:00 incoming scans stop incrementing, but the saved total is still returned.
4. Next 06:00 queries use a new date key. This is logical rollover, not a scheduled deletion/reset job.

## F. Importance to This Project

It prevents teachers interpreting midnight as reset or QR generation as operator-backed passenger identity verification.

## G. Relationship to the Actual Implementation

- [src/server/sea-route-visitors.js](../../src/server/sea-route-visitors.js)
- [src/server/routes/sea-route-visitors.js](../../src/server/routes/sea-route-visitors.js)
- [src/client/src/SeaRoutePage.jsx](../../src/client/src/SeaRoutePage.jsx)
- [src/client/src/useVisitorCount.js](../../src/client/src/useVisitorCount.js)

Related features: [F-18](../03-Feature-Guides/18-arrival-counter.md).

## H. Validation and Verification

QR matrices, duplicate/outgoing scans and 06:00/18:00 boundaries pass controlled tests. The two collection writes are not one transaction, and public POST lacks operator authorization; those limits remain proposed issues.

Related named checks: [TC-087](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-087), [TC-088](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-088), [TC-089](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-089), [TC-090](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-090). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Time-gated counts describe accepted submissions, not verified unique travelers.
