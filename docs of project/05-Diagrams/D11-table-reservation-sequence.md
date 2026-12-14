# D11 — Restaurant table request and confirmation

## A. Diagram Title

D11 — Restaurant table request and confirmation.

## B. Brief Introduction

Table requests use concrete labels and a shared restaurant-owner table pool.

## C. Purpose of the Diagram

Explain why availability is rechecked when confirming and why pending requests do not reserve confirmed capacity.

## D. Diagram

```mermaid
sequenceDiagram
  actor C as Customer
  participant API as Table API
  participant DB as MongoDB
  actor V as Restaurant owner
  C->>API: GET availability with date and interval
  API->>DB: Read owner config and confirmed overlaps
  API-->>C: Available table labels
  C->>API: POST reserve with labels and requestId
  API->>DB: Transaction: lock config and approved restaurant
  API->>DB: Validate replay and current confirmed occupancy
  API->>DB: Insert pending reservation
  API-->>C: Pending request
  V->>API: POST confirm with reply
  API->>DB: Transaction: lock config and approved restaurant
  API->>DB: Recheck selected tables and time window
  alt Capacity still available
    API->>DB: Mark confirmed
    API-->>V: Saved
  else Table conflict or invalid time
    API-->>V: 409 or validation error
  end
  C->>API: GET own reservations
  API-->>C: Current status and owner reply
```

## E. How the Diagram Works

1. Public restaurant listings group approved dishes by vendor; authenticated availability checks use that owner ID.
2. A request validates selected labels, hours, interval and idempotency, then stores pending status.
3. Owner confirmation rechecks the same pool inside a transaction; two conflicting pending requests cannot both be assumed confirmed.
4. Cancellation releases confirmed occupancy; configuration changes must preserve existing future commitments.

## F. Importance to This Project

Transaction and capacity reasoning can be evaluated independently of the visual table selector.

## G. Relationship to the Actual Implementation

- [src/client/src/RestaurantReservations.jsx](../../src/client/src/RestaurantReservations.jsx)
- [src/vendor/TableReservations.jsx](../../src/vendor/TableReservations.jsx)
- [src/server/table-reservations.js](../../src/server/table-reservations.js)
- [src/server/routes/table-reservations.js](../../src/server/routes/table-reservations.js)

Related features: [F-09](../03-Feature-Guides/09-restaurant-tables.md).

## H. Validation and Verification

Time, overlap, labels and legacy-capacity tests pass. The atomic/scoped MongoDB integration case is NOT RUN. Adjacent half-open intervals do not overlap.

Related named checks: [TC-099](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-099), [TC-100](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-100), [TC-101](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-101), [TC-102](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-102), [TC-103](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-103), [TC-104](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-104). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Final capacity is established at confirmation, not merely at request creation.
