# D10 — Client service request activity

## A. Diagram Title

D10 — Client service request activity.

## B. Brief Introduction

A service request asks an owner to confirm a stay, food, ride or sea experience; it is not an immediate inventory reservation.

## C. Purpose of the Diagram

Trace how server-derived ownership, validation and owner decisions prevent the browser from choosing its own confirmation status.

## D. Diagram

```mermaid
flowchart TD
  A[Browse approved listing] --> B{Customer session?}
  B -->|No| Login[Sign in]
  Login --> B
  B -->|Yes| C[Enter future date, guest details and request]
  C --> D{Valid fields and idempotency key?}
  D -->|No| Error[400 or 409; correct or refresh]
  D -->|Yes| E[Lock approved business; derive owner and service type]
  E --> F[Create pending serviceRequest or replay same request]
  F --> G[Owning vendor inbox]
  G --> H{Owner decision}
  H -->|Confirm with availability check and reply| I[confirmed]
  H -->|Decline with reply| J[declined]
  F --> K[cancelled]
  I -->|Cancel before start| K
  I --> L[Customer sees reply and updated state]
  J --> L
  K --> L
```

## E. How the Diagram Works

1. A signed-in customer supplies dates/details; the backend derives business ownership and supported request kind.
2. An approved-business write serializes creation with listing changes; the customer/request ID pair guards replays.
3. Only the owning vendor may confirm/decline. Confirmation requires a future start, approved service and availabilityChecked=true.
4. Cancellation and decision transitions increment revisions and update inbox read timestamps.

## F. Importance to This Project

The distinction between a request and guaranteed capacity is essential when demonstrating booking behavior to a teacher.

## G. Relationship to the Actual Implementation

- [src/client/src/ServiceBooking.jsx](../../src/client/src/ServiceBooking.jsx)
- [src/shared/ServiceRequestInbox.jsx](../../src/shared/ServiceRequestInbox.jsx)
- [src/server/service-requests.js](../../src/server/service-requests.js)
- [src/server/routes/service-requests.js](../../src/server/routes/service-requests.js)

Related features: [F-08](../03-Feature-Guides/08-client-service-requests.md).

## H. Validation and Verification

Request field/state/auth tests pass. DB concurrency/ownership integration is NOT RUN. Pending cancellation and confirmed cancellation-before-start are supported; terminal requests cannot reopen.

Related named checks: [TC-091](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-091), [TC-092](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-092), [TC-093](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-093), [TC-094](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-094), [TC-095](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-095). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

An owner reply converts an inquiry into a confirmed request, without automated inventory allocation.
