# F-09 — Restaurant table requests and availability

## Summary, purpose and importance

Provide table availability and pending table requests with atomic owner confirmation and conflict checks. A shared owner-level table pool prevents dish listings from accidentally creating independent restaurant capacities.

**Implementation status:** Implemented.

**Roles:** Customer and vendor with an approved restaurant.

## Functional requirements

- [FR-09](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-09): Provide table availability and pending table requests with atomic owner confirmation and conflict checks.
- Enforce the specific rules in [VR-09](../04-Validation-and-Security/input-validation-catalog.md#vr-09) and expose the failure states described below.

## Preconditions and postconditions

**Before:** An approved restaurant exists and its vendor configures table count/hours; customer signs in to request tables.

**After:** A pending request is created; owner confirmation succeeds only when selected tables remain available, otherwise a conflict is returned.

## Step-by-step workflow

1. Browse the public restaurant directory and choose a date/time interval.
2. Check available labels and choose distinct tables.
3. Submit the pending request with guest details/requestId.
4. Owner confirms or declines with a reply; confirmation rechecks table capacity under the shared config lock.

## Business logic

All restaurant/dish posts belonging to one vendor share one table pool. Confirmed half-open intervals hold capacity; adjacent intervals do not overlap. Pending requests do not hold confirmed capacity. Legacy unlabeled reservations still consume available capacity.

## Input validation rules

At least 30 minutes, future within 180 days, opening/closing on the same day, table count/quantity 1–1000 and unique recognized labels. Config changes cannot invalidate existing future confirmed reservations.

## Authorization checks

Public directory GET is anonymous; availability and own history require customer role; settings/decisions require owner-scoped vendor role.

## Error handling

400 malformed interval/labels; 404 unavailable restaurant; 409 missing config, conflicting table/hour settings or stale/started booking; 401 for protected anonymous calls.

## Database and storage operations

restaurantTables uses vendor ID as _id. tableReservations holds ownerId/customerId, labels, interval and pending/confirmed/declined/cancelled status; customerId+requestId is unique.

## Implementation references

- [src/client/src/RestaurantReservations.jsx](../../src/client/src/RestaurantReservations.jsx)
- [src/vendor/TableReservations.jsx](../../src/vendor/TableReservations.jsx)
- [src/server/table-reservations.js](../../src/server/table-reservations.js)
- [src/server/routes/table-reservations.js](../../src/server/routes/table-reservations.js)

## Relevant diagrams

- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D11 — Restaurant table request and confirmation](../05-Diagrams/D11-table-reservation-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-099](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-099) | client tables are atomic, scoped, idempotent and notify the owning restaurant | NOT RUN |
| [TC-100](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-100) | table reservation validation uses Dhaka time, real dates and bounded table quantities | PASS |
| [TC-101](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-101) | overlap checks count peak concurrent tables, allow adjacent times and ignore cancellations | PASS |
| [TC-102](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-102) | restaurant configuration rejects invalid counts and overnight hours | PASS |
| [TC-103](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-103) | private reservation and notification routes require authentication before database access | PASS |
| [TC-104](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-104) | table labels are stable and selections reject duplicates or invalid labels | PASS |
| [TC-105](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-105) | specific tables are held for any overlap, released at boundaries, and legacy bookings retain capacity | PASS |

[MAN-09](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-09) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Owner-level table pool, labeled table selection, Dhaka-time rules, confirmation recheck and cancellations. Pending requests do not hold confirmed capacity; database concurrency test NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
