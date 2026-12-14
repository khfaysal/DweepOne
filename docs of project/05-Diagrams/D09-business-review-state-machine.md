# D09 — Business review lifecycle

## A. Diagram Title

D09 — Business review lifecycle.

## B. Brief Introduction

Business status controls public discovery and new operational work.

## C. Purpose of the Diagram

Explain review feedback, resubmission and suspension without implying that every edit automatically triggers a new review.

## D. Diagram

```mermaid
stateDiagram-v2
  [*] --> pending: vendor application
  pending --> approved: owner or reviewer approves
  pending --> rejected: reject with reason
  pending --> changes_requested: correction details
  approved --> changes_requested: request improvements
  changes_requested --> pending: vendor resubmits
  rejected --> pending: vendor resubmits
  approved --> suspended: suspend with reason
  suspended --> approved: reactivate
  pending --> deleted: vendor deletion guard
  approved --> deleted: vendor deletion guard
  rejected --> deleted: vendor deletion guard
  changes_requested --> deleted: vendor deletion guard
  suspended --> deleted: vendor deletion guard
  deleted --> [*]
```

## E. How the Diagram Works

1. Applications start pending with vendor ownership fixed by the server.
2. Owner/reviewer decisions require valid current status and revision; correction includes area and suggestion.
3. Vendors resubmit only returned or rejected applications. Ordinary edit retains the current status in the business route.
4. Deletion checks selected current/future confirmed bookings/requests and soft-deletes the listing and inventory.

## F. Importance to This Project

The lifecycle explains why a public approved listing disappears after suspension and why current implementation should not be described as universal reapproval-on-edit.

## G. Relationship to the Actual Implementation

- [src/server/routes/businesses.js](../../src/server/routes/businesses.js)
- [src/server/routes/admin.js](../../src/server/routes/admin.js)
- [src/server/platform.js](../../src/server/platform.js)
- [src/vendor/VendorPanel.jsx](../../src/vendor/VendorPanel.jsx)

Related features: [F-05](../03-Feature-Guides/05-business-review.md), [F-10](../03-Feature-Guides/10-admin-governance.md).

## H. Validation and Verification

Application-field tests pass; database moderation/operational integration is NOT RUN. Admin review writes use optimistic revision filters and transactional audit logging.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-021](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-021), [TC-022](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-022). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Explicit review transitions govern publication; ordinary edits have different rules.
