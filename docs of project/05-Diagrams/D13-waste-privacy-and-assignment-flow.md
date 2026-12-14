# D13 — Waste reporting, assignment and public privacy

## A. Diagram Title

D13 — Waste reporting, assignment and public privacy.

## B. Brief Introduction

PlasticLoop stores precise reports for review but publishes only generalized eligible groups.

## C. Purpose of the Diagram

Explain contact/location privacy and distinguish implemented assignment from an unimplemented complete collection workflow.

## D. Diagram

```mermaid
flowchart TD
  Visitor[Visitor supplies contact and GPS or Maps link] --> Valid[Validate category, contact and location]
  Valid --> Private[(Pending waste report with private details)]
  Private --> Owner[Owner review]
  Owner --> Assign[Assign active collector]
  Assign --> Collector[Assigned collector reads precise location]
  Owner --> Gate{Consent and in-bounds coordinates?}
  Gate -->|No| NoMap[Keep out of public map]
  Gate -->|Yes| Approved[Approved report]
  Approved --> Group[Group by approx. 1 km cell, category and status]
  Group --> Min{At least 3 reports in group?}
  Min -->|No| Suppress[Suppress sparse group]
  Min -->|Yes| Public[Generalized marker without contacts]
  Public --> Density{30 reports and 5 visible groups?}
  Density -->|Yes| Heat[Enable density view]
  Density -->|No| Markers[Markers only]
```

## E. How the Diagram Works

1. Intake accepts GPS or supported Maps links and retains reporter contact details privately.
2. Owner assignment grants a collector access only to assigned reports.
3. Owner public approval requires consent, category validity and island coordinates.
4. Public grouping suppresses sparse cells; density has a higher threshold. No collection-completion step is invented in this flow.

## F. Importance to This Project

Teachers can inspect a concrete privacy mechanism rather than a generic claim that all location data is public or anonymous.

## G. Relationship to the Actual Implementation

- [src/client/src/WasteReportForm.jsx](../../src/client/src/WasteReportForm.jsx)
- [src/server/wasteMap.js](../../src/server/wasteMap.js)
- [src/server/routes/admin-waste-map.js](../../src/server/routes/admin-waste-map.js)
- [src/client/src/explorer/WasteMapLayer.jsx](../../src/client/src/explorer/WasteMapLayer.jsx)

Related features: [F-14](../03-Feature-Guides/14-plasticloop.md).

## H. Validation and Verification

Consent, minimum-group, density and collector-scope tests pass. Deployment abuse resistance and actual collection operations remain unverified.

Related named checks: [TC-023](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-023), [TC-024](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-024), [TC-025](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-025), [TC-026](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-026), [TC-027](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-027), [TC-028](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-028). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Public maps show safe aggregates; assigned operational users see precise reports.
