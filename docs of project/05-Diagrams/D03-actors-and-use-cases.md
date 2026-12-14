# D03 — Actors and authorized use cases

## A. Diagram Title

D03 — Actors and authorized use cases.

## B. Brief Introduction

This actor map shows what each role may attempt. It is a Mermaid flowchart approximation, not strict UML use-case notation.

## C. Purpose of the Diagram

Make authorization visible to reviewers, including anonymous write endpoints and staff access levels.

## D. Diagram

```mermaid
flowchart LR
  subgraph System[DweepOne use cases]
    Public[Browse catalogs, maps, notices and archive]
    Intake[Submit waste or arrival count]
    Requests[Own service and table requests]
    Profile[Own client account]
    Own[Own business, inventory and requests]
    Review[Review businesses and places]
    Publish[Publish notices and historical photos]
    Team[Manage staff and account status]
    Lookup[Account and operational booking lookup]
    Waste[Review and assign waste reports]
    Assigned[Read assigned precise reports]
    Registry[Maintain image registry]
  end
  Guest[Anonymous visitor] --> Public
  Guest --> Intake[Submit waste or arrival count]
  Customer[Customer] --> Requests[Own service and table requests]
  Customer --> Profile[Own client account]
  Vendor[Vendor] --> Own[Own business, inventory and requests]
  Owner[Super admin owner] --> Review[Review businesses and places]
  Reviewer[Reviewer] --> Review
  Owner --> Publish[Publish notices and historical photos]
  Owner --> Team[Manage staff and account status]
  Support[Support] --> Lookup[Account and operational booking lookup]
  Owner --> Lookup
  Owner --> Waste[Review and assign waste reports]
  Collector[Collector] --> Assigned[Read assigned precise reports]
  Operator[Image-maintenance token holder] --> Registry[Maintain image registry]
```

## E. How the Diagram Works

1. Anonymous browsing requires no account; waste and counter submissions also lack a role gate.
2. Customer and vendor APIs scope data to the authenticated account.
3. Super-admin access levels restrict directories, review, team operations and waste visibility.
4. The standalone image-maintenance API uses a separate bearer secret, not the admin-panel cookie.

## F. Importance to This Project

It prevents confusing the super_admin role with unrestricted owner privileges and identifies a public counter trust limitation.

## G. Relationship to the Actual Implementation

- [src/server/routes/admin.js](../../src/server/routes/admin.js)
- [src/server/routes/service-requests.js](../../src/server/routes/service-requests.js)
- [src/server/routes/table-reservations.js](../../src/server/routes/table-reservations.js)
- [src/server/wasteMap.js](../../src/server/wasteMap.js)
- [src/server/routes/images.js](../../src/server/routes/images.js)
- [src/server/routes/sea-route-visitors.js](../../src/server/routes/sea-route-visitors.js)

Related features: [F-02](../03-Feature-Guides/02-accounts-and-sessions.md), [F-08](../03-Feature-Guides/08-client-service-requests.md), [F-09](../03-Feature-Guides/09-restaurant-tables.md), [F-10](../03-Feature-Guides/10-admin-governance.md), [F-14](../03-Feature-Guides/14-plasticloop.md), [F-18](../03-Feature-Guides/18-arrival-counter.md).

## H. Validation and Verification

Account boundary and request-method tests pass. Full role/data isolation against MongoDB remains NOT RUN; see the five integration cases in the test catalog.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Authorization depends on role, access level and ownership, with documented anonymous exceptions.
