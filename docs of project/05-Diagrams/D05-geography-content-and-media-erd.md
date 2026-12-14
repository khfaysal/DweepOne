# D05 — Geography, content and media logical ERD

## A. Diagram Title

D05 — Geography, content and media logical ERD.

## B. Brief Introduction

Content, geography, audit and reporting records extend the commerce model with nullable references and embedded provenance.

## C. Purpose of the Diagram

Show which records link to accounts and which are independent content or derived counters.

## D. Diagram

```mermaid
erDiagram
  businesses |o--o| places : optional_businessId
  superAdmins |o--o{ places : verification_reviewedBy
  superAdmins |o--o{ wasteReports : assignedCollectorId_string
  superAdmins ||--o{ adminAuditLogs : actorId
  places { ObjectId _id ObjectId businessId object geometry object source object verification string status }
  wasteReports { ObjectId _id string assignedCollectorId object geometry string reporterContact boolean publicMapConsent object review }
  adminAuditLogs { ObjectId _id ObjectId actorId string action string subject string note }
  plasticLoopHistory { ObjectId _id int year int displayOrder string url string cloudinaryPublicId boolean published int revision }
  travelNotices { ObjectId _id string priority string sourceUrl boolean published int revision }
  images { string _id string url string cloudinaryPublicId boolean archived }
  seaRouteDailyCounts { string _id int count date updatedAt }
  seaRouteVisitorScans { string _id string date string direction date createdAt }
```

## E. How the Diagram Works

1. A place may be an independent reviewed OSM location or link to an approved business; embedded verification records reviewer provenance.
2. Waste reports retain private contact/geometry and an optional assigned collector string ID.
3. Audit rows record actors and descriptive subjects; a subject is not an enforced foreign key.
4. History, notices and generic images are separate collections. Counters and scans share a reporting-date value, not a transactional foreign-key constraint.

## F. Importance to This Project

It avoids implying that every upload belongs to the generic images registry or that generalized waste points expose original report coordinates.

## G. Relationship to the Actual Implementation

- [src/server/places.js](../../src/server/places.js)
- [src/server/wasteMap.js](../../src/server/wasteMap.js)
- [src/server/plasticloop-history.js](../../src/server/plasticloop-history.js)
- [src/server/travel-notices.js](../../src/server/travel-notices.js)
- [src/server/images.js](../../src/server/images.js)
- [src/server/sea-route-visitors.js](../../src/server/sea-route-visitors.js)
- [src/server/platform.js](../../src/server/platform.js)

Related features: [F-13](../03-Feature-Guides/13-reviewed-places.md), [F-14](../03-Feature-Guides/14-plasticloop.md), [F-16](../03-Feature-Guides/16-historical-photo-carousel.md), [F-17](../03-Feature-Guides/17-travel-notices.md), [F-18](../03-Feature-Guides/18-arrival-counter.md), [F-20](../03-Feature-Guides/20-media-storage.md).

## H. Validation and Verification

Public projection, content validation, aggregation and counter tests pass. Collection contents and orphan/reference cleanup were not inspected on a live database.

Related named checks: [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023), [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024), [TC-025](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-025), [TC-026](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-026), [TC-027](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-027), [TC-028](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-028). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Metadata links, embedded provenance and public projections are distinct from media bytes and private locations.
