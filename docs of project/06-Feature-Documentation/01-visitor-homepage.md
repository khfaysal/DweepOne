# F-01 — Visitor homepage and service navigation

## Summary, purpose and importance

Provide public navigation to supported island services and information, with a usable static hero when video motion is unavailable. Clear service choices help a first-time visitor understand what the system offers before creating an account.

**Implementation status:** Implemented.

**Roles:** Anonymous visitors and signed-in users.

## Functional requirements

- [FR-01](../02-Requirements/software-requirements-specification.md#fr-01): Provide public navigation to supported island services and information, with a usable static hero when video motion is unavailable.
- Enforce the specific rules in [VR-01](../07-Validation-and-Security/input-validation-catalog.md#vr-01) and expose the failure states described below.

## Preconditions and postconditions

**Before:** A supported browser loads the client build; remote media access is optional for the static fallback.

**After:** A service/page is selected without creating a booking or changing server data.

## Step-by-step workflow

1. Open the client homepage and pass the arrival presentation.
2. Choose a service card, Explorer, bookings, PlasticLoop or Travel Notice.
3. For video motion, the component selects desktop/mobile media and handles pause, visibility and preference changes.

## Business logic

Client route state uses the URL hash and component state. Hero media is a generated cinemagraph, not a live camera. A card navigates to a feature; it does not itself confirm an order.

## Input validation rules

Only recognized routes/category IDs select supported views. Motion eligibility checks reduced-motion, Save-Data and reported slow connection types; image fallback remains available.

## Authorization checks

Public navigation is ungated. Account-only actions enforce their own backend role checks after navigation.

## Error handling

Video delivery errors retain the image. Autoplay rejection exposes a play control. Catalog/API errors belong to their destination components.

## Database and storage operations

No direct homepage writes. Visitor count and published content components read their respective APIs.

## Implementation references

- [src/client/src/main.jsx](../../src/client/src/main.jsx)
- [src/client/src/HeroScene.jsx](../../src/client/src/HeroScene.jsx)
- [src/client/src/service-dock.css](../../src/client/src/service-dock.css)

## Relevant diagrams

- [D01 — System architecture](../11-Diagrams/D01-system-architecture.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D02 — Frontend component architecture](../11-Diagrams/D02-frontend-components.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D15 — Local development and built deployment](../11-Diagrams/D15-build-and-deployment-architecture.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../08-Testing-and-QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-123](../08-Testing-and-QA/test-case-catalog-and-results.md#tc-123) | built panels serve direct links, panel assets and the shared API on one origin | PASS |

[MAN-01](../08-Testing-and-QA/integration-and-manual-test-plan.md#man-01) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Service links, responsive cards and Cloudinary cinemagraph with static/reduced-motion fallback. Browser layout and playback need manual evidence. 

[Feature index](README.md) · [Traceability matrix](../02-Requirements/requirements-traceability-matrix.md)
