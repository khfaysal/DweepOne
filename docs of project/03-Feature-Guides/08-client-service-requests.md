# F-08 — Client service requests and owner decisions

## Summary, purpose and importance

Create idempotent service requests and allow only authorized participants to view and transition them. The request inbox makes the provider decision and reply visible to the customer without claiming automatic availability.

**Implementation status:** Implemented.

**Roles:** Authenticated customer and the actual listing owner.

## Functional requirements

- [FR-08](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-08): Create idempotent service requests and allow only authorized participants to view and transition them.
- Enforce the specific rules in [VR-08](../04-Validation-and-Security/input-validation-catalog.md#vr-08) and expose the failure states described below.

## Preconditions and postconditions

**Before:** Approved supported stay/food/ride/sea listing; customer session; future requested start.

**After:** A pending request or authorized status transition is saved with appropriate inbox unread/read state.

## Step-by-step workflow

1. Customer chooses a supported listing and submits dates, guest/contact and service-specific details.
2. Server derives owner/type, validates idempotency and inserts pending status.
3. Vendor reads its inbox and confirms with availability acknowledgement/reply or declines.
4. Customer reads the reply or cancels an eligible request.

## Business logic

Food kinds are order/seats; other request kinds derive from the business. Confirmation is a manual owner commitment and does not decrement the operational inventory collection. Terminal requests cannot reopen.

## Input validation rules

Future start within 180 days; stay 1–90 nights; applicable end time after start same day; quantity/guests 1–1000; guest ≤100, contact ≤150, optional message ≤1500 and ride pickup ≤200. UUID-shaped requestId and safe revision required.

## Authorization checks

Customer and vendor lists scope customerId/ownerId. Only owning vendor may confirm/decline; eligible cancellation is scoped to the participating caller.

## Error handling

400 invalid fields/availability acknowledgement; 401/403 session/role; 409 changed/unavailable service, mismatched replay or disallowed transition.

## Database and storage operations

serviceRequests has unique customerId+requestId and inbox indexes. Creation/confirmation locks the business in a transaction; status changes increment revision.

## Implementation references

- [src/client/src/ServiceBooking.jsx](../../src/client/src/ServiceBooking.jsx)
- [src/shared/ServiceRequestInbox.jsx](../../src/shared/ServiceRequestInbox.jsx)
- [src/server/service-requests.js](../../src/server/service-requests.js)
- [src/server/routes/service-requests.js](../../src/server/routes/service-requests.js)

## Relevant diagrams

- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D10 — Client service request activity](../05-Diagrams/D10-service-request-activity.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-091](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-091) | service requests route to the real owner, isolate guests, replay safely and enforce owner decisions | NOT RUN |
| [TC-092](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-092) | service requests support four services and derive their type from the business | PASS |
| [TC-093](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-093) | requests reject past dates, invalid ranges, missing contact and invalid quantities | PASS |
| [TC-094](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-094) | only an owner can confirm or decline and terminal requests cannot be reopened | PASS |
| [TC-095](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-095) | service requests require authentication and enforce same-origin writes on both deployments | PASS |

[MAN-08](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-08) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Stays, food orders/seating inquiries, rides and sea requests; pending/confirmed/declined/cancelled states, scoped inbox and read indicators. Owner manually checks availability; this is not online payment or automatic inventory allocation. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
