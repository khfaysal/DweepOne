# F-07 — Vendor inventory, pricing and operational bookings

## Summary, purpose and importance

Manage typed inventory, date-sensitive prices and capacity-checked vendor-entered reservations. Inventory rules give providers a capacity and pricing record for their own operational reservations.

**Implementation status:** Implemented.

**Roles:** Vendor operating an owned business; administrators reviewing operational booking history.

## Functional requirements

- [FR-07](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-07): Manage typed inventory, date-sensitive prices and capacity-checked vendor-entered reservations.
- Enforce the specific rules in [VR-07](../04-Validation-and-Security/input-validation-catalog.md#vr-07) and expose the failure states described below.

## Preconditions and postconditions

**Before:** The vendor owns the business. New operational reservations require approved status; some maintenance actions allow additional states as coded.

**After:** Inventory/date changes preserve checked commitments, or a confirmed operational booking stores its calculated total and occupied days.

## Step-by-step workflow

1. Choose an owned business and inventory kind.
2. Set base/weekend prices, capacity, available status and optional per-date rules.
3. Inspect availability and submit a vendor-entered guest reservation with a request reference.
4. The transaction locks the business, checks capacity across days/slots and stores a confirmed booking or a conflict.

## Business logic

Room pricing uses Thursday–Saturday weekend prices with explicit date overrides taking precedence. Checkout day is excluded. Persisted totals remain snapshots after future price changes. Menus are not reservable inventory.

## Input validation rules

Prices 0–1,000,000 with two-decimal precision; non-menu capacity 1–10000; valid seating HH:MM slots; room stays 1–90 nights; quantity 1–10000. Date override capacity can be zero.

## Authorization checks

ownedBusiness/manageBusiness scope by authenticated vendor. Item IDs must belong to that business. The main admin booking directory has separate read grants.

## Error handling

400 bad inventory type/range; 404 missing item; 409 insufficient capacity, changed business or incompatible future commitments.

## Database and storage operations

Writes businesses revision within transaction plus inventory or bookings; bookings hold days/slot/quantity/total/requestId. Cancellation changes confirmed to cancelled.

## Implementation references

- [src/vendor/Inventory.jsx](../../src/vendor/Inventory.jsx)
- [src/vendor/Reservations.jsx](../../src/vendor/Reservations.jsx)
- [src/server/platform.js](../../src/server/platform.js)
- [src/server/routes/vendor.js](../../src/server/routes/vendor.js)

## Relevant diagrams

- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D09 — Business review lifecycle](../05-Diagrams/D09-business-review-state-machine.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D11 — Restaurant table request and confirmation](../05-Diagrams/D11-table-reservation-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021) | hotel totals use the confirmed nightly rates and exclude checkout day | PASS |
| [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022) | two dashboards share review, operations, permissions and reservation history | NOT RUN |
| [TC-111](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-111) | applications need only category, name and bio; inventory cannot enter the application | PASS |
| [TC-112](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-112) | hotel pricing uses Thursday–Saturday weekends and date overrides take precedence | PASS |
| [TC-113](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-113) | mixed weekday and weekend stays calculate each night and preserve saved totals after edits | PASS |
| [TC-114](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-114) | menu items validate meal periods, prices and category | PASS |
| [TC-115](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-115) | stay applications require a supported category and other services do not inherit one | PASS |
| [TC-116](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-116) | food applications require a supported category and stays discard food categories | PASS |
| [TC-117](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-117) | ride applications require a supported ride type and isolate unrelated services | PASS |
| [TC-118](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-118) | sea experiences require a supported category and clear unrelated service categories | PASS |
| [TC-119](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-119) | SeaRoute requires a valid category and stays separate from sea experiences | PASS |

[MAN-07](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-07) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Room/menu/seating/service inventory, weekday/weekend/date prices, capacity and vendor-entered confirmed reservations. Uses bookings, not the client request collection; DB integration NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
