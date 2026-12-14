# D04 — Identity and commerce logical ERD

## A. Diagram Title

D04 — Identity and commerce logical ERD.

## B. Brief Introduction

This logical document model separates identity storage from business and reservation records. Lines describe application references, not SQL foreign keys.

## C. Purpose of the Diagram

Prevent the three booking models and role-specific accounts from being collapsed into invented tables.

## D. Diagram

```mermaid
erDiagram
  users ||--o| clients : role_record
  users ||--o| vendors : role_record
  users ||--o| superAdmins : role_record
  users ||--o{ sessions : userId
  clients ||--o| googleIdentities : userId
  clients |o--o{ googleLoginChallenges : optional_userId_string
  vendors ||--o{ businesses : ownerId
  businesses ||--o{ inventory : businessId
  businesses ||--o{ bookings : businessId
  inventory ||--o{ bookings : itemId
  businesses ||--o{ serviceRequests : businessId
  clients ||--o{ serviceRequests : customerId
  vendors ||--o{ serviceRequests : ownerId
  vendors ||--o| restaurantTables : owner_as_id
  vendors ||--o{ tableReservations : ownerId
  clients ||--o{ tableReservations : customerId
  users { ObjectId _id string email string role }
  clients { ObjectId _id string email string passwordHash }
  vendors { ObjectId _id object vendorProfile }
  superAdmins { ObjectId _id string access boolean disabled }
  sessions { string _id ObjectId userId string panel date expiresAt int epoch }
  googleIdentities { string _id ObjectId userId }
  googleLoginChallenges { string _id string userId boolean link date expiresAt }
  authAttempts { string _id int count date expiresAt }
  businesses { ObjectId _id ObjectId ownerId string status int revision }
  inventory { ObjectId _id ObjectId businessId string kind array dates }
  bookings { ObjectId _id ObjectId itemId string status number total }
  serviceRequests { ObjectId _id ObjectId customerId string requestId string status }
  restaurantTables { ObjectId _id int count string opens string closes }
  tableReservations { ObjectId _id ObjectId ownerId array tables string status }
```

## E. How the Diagram Works

1. The users registry preserves global email identity; a role-specific collection holds the detailed account. Legacy users records are still readable.
2. Session hashes refer to account IDs; Google subject links point only to clients. Challenges may have no client ID during initial sign-in.
3. A vendor owns businesses and inventory; operational bookings store item/day totals.
4. Client serviceRequests require owner decisions, while tableReservations use a vendor-level restaurantTables pool.

## F. Importance to This Project

The logical separation explains why an administrator reading bookings does not automatically see every serviceRequest or tableReservation.

## G. Relationship to the Actual Implementation

- [src/server/account-storage.js](../../src/server/account-storage.js)
- [src/server/auth.js](../../src/server/auth.js)
- [src/server/google-auth.js](../../src/server/google-auth.js)
- [src/server/platform.js](../../src/server/platform.js)
- [src/server/service-requests.js](../../src/server/service-requests.js)
- [src/server/table-reservations.js](../../src/server/table-reservations.js)

Related features: [F-02](../03-Feature-Guides/02-accounts-and-sessions.md), [F-03](../03-Feature-Guides/03-google-sign-in.md), [F-07](../03-Feature-Guides/07-vendor-inventory-bookings.md), [F-08](../03-Feature-Guides/08-client-service-requests.md), [F-09](../03-Feature-Guides/09-restaurant-tables.md).

## H. Validation and Verification

Storage layout, request validation and pricing tests pass. The live identity split and transaction concurrency tests are NOT RUN. Account role siblings are mutually exclusive by application logic; optional passwordHash accommodates Google-created clients.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Different reservation collections implement different commitments and must be explained separately.
