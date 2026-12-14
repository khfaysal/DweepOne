# D02 — Frontend component architecture

## A. Diagram Title

D02 — Frontend component architecture.

## B. Brief Introduction

The application uses separate entry points and shared React modules rather than a single universal workspace.

## C. Purpose of the Diagram

Explain how routes, authentication screens and reusable domain components connect.

## D. Diagram

```mermaid
flowchart TD
  Client[Client main.jsx] --> Hero[HeroScene and service dock]
  Client --> Catalog[Stay / Food / Ride / Sea / SeaRoute]
  Client --> Explorer[Lazy IslandExplorer]
  Client --> Content[Photo archive and TravelNotices]
  Client --> Account[Shared Account]
  Account --> Inbox[ServiceRequestInbox and restaurant history]
  Catalog --> Request[ServiceBooking]
  Explorer --> Cesium[CesiumViewer and LocationExplorer]
  Vendor[Vendor main.jsx] --> VP[VendorPanel]
  Admin[Admin main.jsx] --> AP[SuperAdminPanel]
  VP --> Account
  AP --> Account
  VP --> Workspace[Shared Workspace primitives]
  AP --> Workspace
  VP --> Operations[Inventory / Reservations / Tables / Places]
  AP --> Moderation[Reviews / Places / Waste / Photos / Notices]
```

## E. How the Diagram Works

1. Client hash changes select public pages or the customer Account route.
2. Catalog components reuse ServiceBooking for eligible request types; restaurant tables remain a distinct component.
3. Vendor and admin entry points wrap role-specific workspaces in the shared account gate.
4. The Explorer loads separately and manages Cesium objects through its specialized components.

## F. Importance to This Project

This explains reuse without falsely claiming React Router, Redux or a shared cross-panel browser session.

## G. Relationship to the Actual Implementation

- [src/client/src/main.jsx](../../src/client/src/main.jsx)
- [src/client/src/ServiceBooking.jsx](../../src/client/src/ServiceBooking.jsx)
- [src/shared/panels/Account.jsx](../../src/shared/panels/Account.jsx)
- [src/shared/panels/Workspace.jsx](../../src/shared/panels/Workspace.jsx)
- [src/vendor/VendorPanel.jsx](../../src/vendor/VendorPanel.jsx)
- [src/super-admin/SuperAdminPanel.jsx](../../src/super-admin/SuperAdminPanel.jsx)

Related features: [F-01](../03-Feature-Guides/01-visitor-homepage.md), [F-04](../03-Feature-Guides/04-profiles.md), [F-06](../03-Feature-Guides/06-service-catalogs.md), [F-10](../03-Feature-Guides/10-admin-governance.md).

## H. Validation and Verification

TC-123 verifies built entry paths/assets. Component composition is source-reviewed; visual placement and keyboard behavior require MAN-01 and MAN-02.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-005](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-005), [TC-006](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-006). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Shared primitives reduce duplication while panels retain separate workflows.
