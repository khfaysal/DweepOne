# F-06 — Public service catalogs and contact discovery

## Summary, purpose and importance

Expose approved service listings in five public catalog families with supported contact, photo and map actions. Approved category-specific catalogs help visitors compare relevant local offerings without browsing internal applications.

**Implementation status:** Implemented for five catalog families; some presentation-only content remains.

**Roles:** Anonymous visitor, customer and listing-owning vendor.

## Functional requirements

- [FR-06](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-06): Expose approved service listings in five public catalog families with supported contact, photo and map actions.
- Enforce the specific rules in [VR-06](../04-Validation-and-Security/input-validation-catalog.md#vr-06) and expose the failure states described below.

## Preconditions and postconditions

**Before:** The catalog API is available and vendors have approved records with valid category values.

**After:** The visitor sees matching listings and may start a separate authenticated request workflow.

## Step-by-step workflow

1. Select Stay, Food, Rides, Sea experiences or SeaRoute.
2. Load the corresponding public businesses view and category-filtered cards.
3. Inspect available owner photos, location/contact details and related menu/service items.
4. Use the supported request action or external map/contact link.

## Business logic

Public queries filter approved status and recognized category identifiers. Food listings preserve restaurant identity separately from dish titles; custom food labels are supported. SeaRoute deliberately omits contact from its public projection.

## Input validation rules

Listing categories are validated on write. Map coordinates require a valid latitude/longitude pair; photo galleries resolve actual URL metadata and fall back when absent.

## Authorization checks

GET catalog views are public; general vendor business GET/POST remain protected. A visible card does not authorize a private booking.

## Error handling

Empty categories and unavailable API states are shown in the UI. Invalid private IDs and wrong roles are rejected server-side. Missing photos are labeled rather than invented.

## Database and storage operations

Reads businesses and, for supported catalog types, available nondeleted inventory. Browser navigation performs no commerce write.

## Implementation references

- [src/client/src/StayPage.jsx](../../src/client/src/StayPage.jsx)
- [src/client/src/FoodPage.jsx](../../src/client/src/FoodPage.jsx)
- [src/client/src/RidePage.jsx](../../src/client/src/RidePage.jsx)
- [src/client/src/SeaPage.jsx](../../src/client/src/SeaPage.jsx)
- [src/client/src/SeaRoutePage.jsx](../../src/client/src/SeaRoutePage.jsx)
- [src/server/routes/businesses.js](../../src/server/routes/businesses.js)

## Relevant diagrams

- [D02 — Frontend component architecture](../05-Diagrams/D02-frontend-components.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D03 — Actors and authorized use cases](../05-Diagrams/D03-actors-and-use-cases.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D06 — Logical data flow and trust boundaries](../05-Diagrams/D06-data-flow-and-trust-boundaries.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-032](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-032) | multiple dishes keep the same restaurant identity and separate menu titles | PASS |
| [TC-033](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-033) | custom food categories validate and group consistently without overwriting standard categories | PASS |
| [TC-045](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-045) | client and staff galleries resolve Cloudinary metadata into the actual image URLs | PASS |
| [TC-046](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-046) | empty or malformed galleries fall back to the cover without producing broken object URLs | PASS |
| [TC-060](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-060) | map coordinates are validated as a complete pair and can be cleared | PASS |
| [TC-061](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-061) | Maps uses the saved destination and lets the visitor choose their origin | PASS |

[MAN-06](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-06) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Approved stays, food, rides, sea and SeaRoute listings, galleries and supported location/contact actions. Live listing counts/contact currency not inspected. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
