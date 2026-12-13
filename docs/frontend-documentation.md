SMART SAINT MARTIN

A 3D GIS-Based Tourism and Sustainability Management Platform

Revised Project Proposal, Software Requirements and Technical Design

Version 1.0  |  November 2026  |  Supervisor review draft

Prepared by: [Student / Team]

Department / University: [To be completed]

Supervisor: [To be completed]

Document status: Proposed scope; not a claim of implemented functionality.

November 2026 scope addition: The team has proposed QR-based ship boarding and return tracking. See `docs/ship-passenger-tracking.md` for the current feature design and official-policy caveats. The earlier exclusion of ticket sales below remains the original proposal's scope; any authorized ticket purchase integration is a separate decision and is not implemented.

November 2026 PlasticLoop addition: The team has proposed a small historical geography view with year-by-year island imagery and a separate approved waste-report overlay. See `docs/plasticloop-geography.md` for scope, source requirements and uncertainty labels. The `CoralLens` entry below describes the earlier, more advanced future analysis; the new map view is not implemented.


SMART SAINT MARTIN  |  REVISED CAPSTONE DOCUMENTATION

### Ride banner photograph (2026-12-06)

`src/client/src/assets/ride-banner.jpg` uses [Man Cycling on a Sandy Beach by the Sea](https://www.pexels.com/photo/man-cycling-on-a-sandy-beach-by-the-sea-33629176/) by PhotoByMau, under the [Pexels license](https://www.pexels.com/license/). Downloaded at 1600 pixels wide. The source records a Canon EOS 5D Mark IV photograph taken on 2022-08-27; no AI generation was used. This is illustrative stock photography, not verified imagery of Saint Martin’s Island. The existing Ride banner layout and overlay are retained.

Executive Summary

Smart Saint Martin is a proposed bilingual, mobile-friendly web platform for Saint Martin’s Island, Bangladesh. It combines a selective interactive 3D geographic representation of the island, resort reservations, bicycle rental and photography/scuba experience bookings, geotagged waste reporting, verified travel notices, and offline-accessible emergency contacts. The revised capstone prioritizes four functional modules and two lightweight supporting features, while deferring complex environmental monitoring and live integrations to future releases.

The prototype will use a modular monolith: Next.js and React Three Fiber for the web interface and 3D scene; FastAPI for business logic; PostgreSQL/PostGIS for transactional and geographic data; and object storage for authorized media. The project will be evaluated through booking correctness, task completion, usability, accessibility, and traceability of waste reports. It is described as digital twin-inspired, not a complete live digital twin.

Document Control

Item

Value

Project type

Final-year software engineering capstone

Delivery

Responsive Progressive Web Application (PWA)

Planned duration

18 weeks (indicative)

Primary users

Tourists, service providers, waste collectors, administrators

Release boundary

Prototype; actual provider/authority integrations only with permission

Source basis

Original six-document proposal package; revised MVP decisions from project discussion

Contents

1. Introduction and Problem Definition

2. Aim, Objectives and Research Questions

3. Scope and Release Plan

4. Stakeholders and User Roles

5. Functional Requirements

6. Nonfunctional Requirements

7. System Architecture

8. Data Model and Integrity

9. User Journeys and Business Rules

10. Security, Safety and Ethics

11. Implementation Methodology

12. Testing and Evaluation

13. Risks, Constraints and Assumptions

14. Deliverables and Future Roadmap

Appendix A. Requirements Traceability


SMART SAINT MARTIN  |  REVISED CAPSTONE DOCUMENTATION

1. Introduction and Problem Definition

1.1 Background

Tourists planning visits to Saint Martin’s Island may need to consult disconnected accommodation listings, individual activity vendors, transport updates and safety contacts. Conventional resort photographs do not always show spatial context, and environmental observations may lack an auditable route from report to collection. A location-aware unified platform could reduce these gaps.

1.2 Problem Statement

The project addresses fragmented tourism information and booking workflows, limited spatial understanding of accommodations and services, and the absence of a unified prototype for reporting and tracking local waste-cleanup tasks. The capstone does not assume that all operators, official schedules, or environmental agencies are digitally connected.

1.3 Proposed Solution

Develop a selected-region 3D island explorer connected to a common catalog, reservations and service-provider workflow. Add PlasticLoop for geotagged waste reports and assignment tracking. Provide a source-attributed SeaRoute notice board and an offline-first IslandSOS directory. Use a shared identity, media and administration layer.

1.4 Project Significance

The software engineering contribution lies in integrating spatial interaction, transaction-safe reservations, role-based administration, offline information access and traceable civic reports in one maintainable system. Evaluation focuses on measured outcomes rather than unsupported claims of real-time island monitoring.

2. Aim, Objectives and Research Questions

2.1 Aim

To design, implement and empirically evaluate a scalable, digital twin-inspired 3D GIS tourism and sustainability prototype for Saint Martin’s Island.

2.2 Measurable Objectives

O1: Deliver a navigable 3D scene with at least 10 curated points of interest and clearly labelled model provenance.

O2: Implement conflict-free resort reservations for selected rooms and dates, with demonstrable cancellation and provider management.

O3: Implement shared service booking for bicycle rentals, photography and scuba diving, including operator/eligibility checks for scuba.

O4: Publish source-attributed travel notices and make verified emergency contacts available from a previously cached PWA.

O5: Demonstrate the complete PlasticLoop lifecycle from geotagged report to moderation, assignment and completion.

O6: Evaluate task completion, booking conflicts, usability, mobile accessibility and application performance.

2.3 Research Questions

RQ1: Does a 3D spatial interface improve users’ understanding of resort locations compared with ordinary listings?

RQ2: Does a unified reservation workflow improve task completion and time compared with fragmented search?

RQ3: Does geotagged, traceable waste reporting improve visibility of cleanup task status?

3. Scope and Release Plan

Release

Modules / features

Scope

MVP — full

3D Explorer

Selected 3D region, 10+ points, resort/landmark selection, model accuracy labels

MVP — full

Resort Booking

Catalog, room inventory, date search, booking, cancellation, provider view

MVP — full

Rental & Experiences

Bicycles, photography, scuba packages, time slots, requests/confirmations

MVP — full

PlasticLoop

Photo/location report, moderation, assignment, collection status

MVP — basic

SeaRoute

The banner introduction shows only the larger, responsive “Your island, beautifully connected.” headline, positioned higher in the banner with space reserved for navigation and service cards. The small brand label, supporting paragraph and hero “See how it works” action have been removed.

The coordinates and Bay of Bengal note occupy the upper-right header area (just below the header on smaller screens). The Bangla and How we serve buttons are removed. The visitor card sits 32px below the Explorer card. The top navigation places Travel notice before My account and omits the Island Explorer and For owners links; the globe entry and owner section remain available.

The main banner service strip uses clean teal backgrounds without photographs and raised icon cards with readable service descriptions and explicit actions. Hover lifts the card and briefly animates its icon; pressing gives tap feedback. Keyboard focus is visible, mobile cards scroll with a swipe hint, and reduced-motion preferences disable these animations. Existing service navigation is unchanged.

The main visitor banner displays the saved arrival total in a compact 160px frosted card with the same padding and type sizes as the 3D Explorer caption, placed directly beneath the 3D Explorer entry in a shared vertical stack. On phones, the stack follows the headline in normal page flow. The card links to SeaRoute. Its visual size is increased by 1.15% and then another 1.25%; backpacked visitor silhouettes with alternating arm/leg movements and subtle body motion pass behind the text at 24% opacity. Animation pauses on hover/focus and is disabled for reduced motion. Both views share count loading and automatic refresh logic. SeaRoute presents one arrival button, QR instructions, scan hours and a confirmation; loading/error states never show a fabricated zero.

The public visitor QR counter accepts incoming scans from 6:00 AM (inclusive) to 6:00 PM (exclusive), Bangladesh time. MongoDB saves each reporting day's total until the next 6:00 AM; the API then selects a new daily record without deleting historical totals. Scans outside the window are not counted. The page updates automatically at opening/closing time, every 30 seconds, and when returning to the tab; there is no manual refresh/reset button or reset endpoint. A live database is required. Existing daily records are preserved; the rollout day's pre-existing total is not reclassified retroactively.

Admin-curated notices, source, timestamp, validity

MVP — basic

IslandSOS

Emergency directory, safety guidance, offline cache and last sync

Future

EcoCapacity; BlueWater; CoralLens; SolarSense

Crowd pressure, laboratory water data, coastal image comparison, energy readings

Future

Drone filming; advanced services

Authorized operator workflows, GPS tracking, payments, advanced integrations

3.1 Explicit Exclusions

No survey-accurate model of every building; no real-time ship tracking or ticket sales; no emergency dispatch; no automatic certification of diving safety or seaworthiness; no production payment processing; no AI waste classification; no live water/energy monitoring. Actual service fulfilment depends on verified external operators.

4. Stakeholders and User Roles

Role

Authorized capabilities

Tourist

Explore, view listings, make/cancel own bookings, submit waste reports, read notices and SOS directory

Service provider

Maintain owned resort/room or service listings, inventory and booking statuses

Waste collector

View assigned waste tasks, record pickup/completion status

Administrator

Verify providers, moderate reports, manage notices/contacts and review audit events

A scuba operator is a verified subtype of service provider rather than a separate global role. Permissions must be restricted by provider ownership and approved service category.

5. Functional Requirements

ID

Requirement

Priority

FR-01

Display selectable georeferenced landmarks and resort exteriors in a performant 3D scene

Must

FR-02

Search resorts by location, dates, capacity and available rooms

Must

FR-03

Create, hold, confirm and cancel reservations without double-confirming inventory

Must

FR-04

Publish bicycle rental, photography and scuba offerings with slots and capacity

Must

FR-05

Capture scuba eligibility information and route approval to a qualified provider

Must

FR-06

Submit waste report with photo, category, location and consent

Must

FR-07

Moderate waste reports; assign and track collector tasks

Must

FR-08

Publish SeaRoute notices with source, date, validity and verification state

Should

FR-09

Cache emergency contacts and show last verified/sync timestamps

Should

FR-10

Support sign-in, role-based access, provider ownership and audit events

Must

FR-11

Provide Bengali/English content for core navigation and essential safety information

Should

FR-12

Clearly label sample, unverified and illustrative data

Must

5.1 Module Specifications

3D Explorer

Input: licensed GIS layers, optimized glTF meshes and anchor coordinates. Output: pan/zoom/orbit view, clickable points, detail links and explicit illustrative/surveyed accuracy status. Use lazy loading and levels of detail.

Resort Booking

Input: resorts, rooms, date inventory and policies. Output: available offers, temporary holds, confirmed/cancelled reservations, booking code and provider view. Checkout is exclusive; payment integration is excluded.

Rental & Experiences

Input: bicycle inventory, photography sessions and scuba packages/slots. Output: reservation requests and provider confirmations. Scuba listings display operator verification, minimum eligibility, required briefing, cancellation/weather policy and a disclaimer that booking is not diving clearance.

PlasticLoop

Input: user-consented photo, approximate/geotagged location and report category. Output: moderation status, collector assignment, completion record and traceable timestamps.

SeaRoute

Input: admin-entered source-backed schedules and travel advisories. Output: timestamped notices; stale/expired information must not appear as current.

IslandSOS

Input: manually verified contacts, locations and safety guidance. Output: cached directory, tap-to-call links where supported and last verification/sync time; no remote dispatch promise.

6. Nonfunctional Requirements

Category

Proposed acceptance / design rule

Performance

Common API p95 target under defined test load: below 800 ms; report actual measurements

3D performance

Measure initial load and interaction on a mid-range mobile device; optimize mesh and textures

Security

HTTPS, hashed passwords, RBAC, rate limits, safe uploads, audit logging

Data integrity

Database transactions and concurrency tests prevent over-confirmation

Accessibility

Keyboard-accessible alternatives to 3D map; WCAG-informed checks

Privacy

Location/media consent, minimization, retention controls and restricted incident data

Reliability

Graceful handling of unavailable APIs; backups and recovery plan

Offline behavior

Emergency directory accessible after successful initial cache; show last sync

Localization

Bengali and English core interface and safety content

Provenance

Source, verification status and timestamp on travel and environmental records

7. System Architecture

Architecture: modular monolith. Tourist PWA, provider portal and admin interface communicate with the FastAPI application through authenticated HTTPS/REST. Domain modules cover identity/RBAC, catalog, bookings, travel/SOS, waste and media. PostgreSQL/PostGIS stores transactional and geospatial records; object storage holds authorized photos and 3D models. Optional analytics workers are deferred.

Layer

Recommended stack / responsibility

Frontend

Next.js, React, React Three Fiber; PWA and bilingual views

API

FastAPI; request validation, policy checks and domain services

Database

PostgreSQL + PostGIS; constraints, spatial indexes and transactions

Media

S3-compatible object storage; signed uploads/URLs

Deployment

CDN frontend, containerized API, managed database, backups and logging

7.1 Booking Concurrency

Search availability → request reservation hold → lock and validate inventory in one database transaction → create booking and hold expiry → provider confirms or policy auto-confirms → release expired holds/cancelled capacity. For room nights, every night in the stay must be checked atomically. Service slots use capacity checks. Payment is not required for the MVP.

7.2 3D Asset Pipeline

Acquire legally reusable basemap and terrain → model selected landmarks/buildings → export optimized glTF → align to geospatial anchors → bind scene object IDs to places/resorts → add simplified mobile fallback. Models must not imply survey-level accuracy unless evidence exists.

8. Data Model and Integrity

The original database design provides a normalized foundation. The MVP retains identity, places, providers, resorts, room inventory, bookings, service offers/slots, media, notices, emergency contacts, waste reports/tasks and audit events. Environmental datasets are deferred without removing the possibility of later modules.

Entity group

Representative tables

Identity

users, roles, user_roles, providers

Geospatial/catalog

places, resorts, rooms, room_inventory

Reservations

bookings, resort_bookings, service_offers, service_slots, service_bookings

Content/media

media_assets, travel_notices, emergency_contacts

Waste

waste_reports, waste_tasks

Governance

audit_events

8.1 Proposed Additions for Revised MVP

For scuba packages, add service-offer eligibility_rules, operator verification metadata and a per-booking acknowledgement/eligibility review state. Avoid storing unnecessary sensitive medical details.

Use booking hold_expires_at, cancellation_reason and status history fields to support reliable booking workflows.

For waste reports, store moderation status, consent flag and optional coarse public coordinates; precise locations remain access-controlled.

Use foreign keys, ownership checks, uniqueness constraints and spatial GiST indexes; audit privileged changes.

9. User Journeys and Business Rules

9.1 Resort Reservation

Tourist opens 3D map → selects resort → reviews listing and policy → chooses dates and room → system checks each stay date → creates hold → confirms reservation → displays booking code. If inventory conflicts or hold expires, the user must reselect.

9.2 Scuba Experience Reservation

Tourist selects scuba offering → reads operator verification, eligibility requirements, location, weather and cancellation rules → chooses available slot → submits required acknowledgements → provider reviews eligibility and conditions → confirms or declines. A reservation never substitutes for on-site assessment, training, appropriate equipment or legal permission.

9.3 Waste Report

Tourist uploads a consented photo and location → system creates pending report → admin checks duplicate/inappropriate submissions → admin assigns collector → collector records completion → status and timestamps become visible to permitted users.

9.4 Travel and Emergency

Admin adds a SeaRoute notice with original source and validity; tourists see freshness status. Tourists can open a previously cached IslandSOS directory when offline; emergency calling depends on network and device capabilities.

10. Security, Safety and Ethics

Enforce provider ownership on every inventory, booking and media operation; do not rely on frontend hiding.

Use salted password hashing, transport encryption, rate limits, input validation and secure file uploads.

Ask for explicit permission before storing user photos or geolocation; apply retention and deletion procedures.

Do not expose precise ecologically sensitive locations or personal incident details on public maps.

Require qualified, authorized scuba operators and distinguish inquiry/booking from approval to dive.

Never label illustrative models, demo listings or simulated readings as live verified information.

Emergency and transport information must show verification and freshness; no claim of guaranteed response.

11. Implementation Methodology

Use Agile iterations with short sprints, requirements prioritization, Git version control, API contracts and continuous testing. Conduct stakeholder interviews or clearly state when personas and datasets are hypothetical. Maintain a requirements-to-tests matrix and evidence for each milestone.

Weeks

Activity

Deliverable

1–2

Requirements, interviews, scope, wireframes

Approved backlog, UI flows, assumptions

3–4

Schema, authentication, API foundation

ERD, RBAC, API skeleton

5–8

GIS asset preparation and 3D explorer

Interactive 3D scene with 10 points

9–11

Resort booking and concurrency logic

Working reservation flow and tests

12–13

Bicycle, photography and scuba bookings

Shared slot system and eligibility workflow

14–15

PlasticLoop reporting and collector workflow

End-to-end waste task lifecycle

16

SeaRoute, IslandSOS and offline cache

Verified notices and cached directory

17–18

Integration, usability/security tests, report

Demo, evaluation results, final report

12. Testing and Evaluation

Test / metric

Method

Success evidence

Reservation conflict rate

Concurrent booking integration tests

0 double-confirmed inventory in test scenarios

3D location understanding

Compare 3D map vs list-only tasks

Report accuracy and completion time

Booking task completion

Moderated user task sessions

Report completion %, median time and errors

Usability

System Usability Scale (SUS)

Report actual SUS score and sample size

Waste workflow

Submit → moderate → assign → close scenarios

Complete audit trail and measured assignment latency

Accessibility

Keyboard, contrast, screen-reader and mobile checks

Audit findings and remediation log

API latency

Defined load-test profile

p95 latency and conditions; compare with 800 ms target

Offline emergency directory

Load once, disconnect, reopen

Contacts available with last-sync indication

Scuba safeguards

Eligibility, capacity and cancellation tests

Ineligible/unverified provider cases cannot auto-confirm

The research questions require a comparison baseline, representative participants, consent, defined tasks and honest reporting of sample limitations. Do not invent measured outcomes before evaluation.

13. Risks, Constraints and Assumptions

Risk

Mitigation

Overly broad scope

Freeze MVP; defer four environmental modules and drone services

No verified provider data

Use clearly labelled demo providers and bookings

3D data/license gaps

Use selected illustrative models and permissioned assets

Mobile rendering issues

LOD, compression, lazy loading and 2D/list fallback

Scuba legality and safety

Qualified operators only; eligibility and weather review

Travel notice staleness

Source links, validity and expiry indicators

Privacy leakage

Consent, restricted coordinates, retention and RBAC

Limited user study

Document sample, bias and scope of conclusions

14. Deliverables and Future Roadmap

14.1 Capstone Deliverables

Responsive bilingual PWA with 3D explorer and selected points of interest.

Functional resort and shared rental/experience booking prototype including scuba.

PlasticLoop report-to-collection workflow.

SeaRoute notice board and cached IslandSOS directory.

Admin/provider/collector role views, schema, API documentation and source code.

Automated tests, user evaluation, risk register and final defense presentation.

14.2 Future Releases

Phase 2 may add EcoCapacity crowd-pressure maps, BlueWater laboratory test visualization, CoralLens georeferenced shoreline comparisons and SolarSense energy dashboards using authorized datasets. Later phases may add drone filming, online payments, live provider inventory, route integrations, richer 3D coverage, and optional analytics/AI. Each future module must preserve provenance and regulatory safeguards.

15. Conclusion

The revised Smart Saint Martin capstone remains technically distinctive while substantially reducing delivery risk. Its four core modules demonstrate geospatial interaction, reliable transactions, activity booking and auditable environmental action; two supporting information features improve visitor utility. Scuba diving remains in the first release as a controlled, provider-reviewed experience. The design leaves clear integration boundaries for future environmental and tourism capabilities without claiming unbuilt live services.

Appendix A. Requirements Traceability

Objective

Related requirements

Primary evidence

O1

FR-01, FR-12

3D explorer demo; spatial task comparison

O2

FR-02, FR-03, FR-10

Reservation tests; provider dashboard

O3

FR-04, FR-05

Bicycle/photo/scuba slot and eligibility tests

O4

FR-08, FR-09

Notice source check; offline test

O5

FR-06, FR-07

Waste report/task workflow audit

O6

FR-01 to FR-12

Usability, accessibility and performance report

Appendix B. Basis and Editorial Notes

This document consolidates and revises the six original Smart Saint Martin planning documents (formal proposal; introduction; SRS/use cases; module architecture; database design; objectives/methodology/scope). The four-core/two-supporting scope, postponement of EcoCapacity and other environmental dashboards, deferral of drone filming, and retention of scuba diving reflect subsequent project decisions. Suggested extra fields, acceptance tests and detailed milestone allocation are proposed refinements requiring supervisor approval.

SMART SAINT MARTIN  |  REVISED CAPSTONE DOCUMENTATION

### Service booking requests (2026-12-06)

Stay, Food & Drinks, Rides and Sea Experiences expose public listing contacts and a Contact & book request form. Client accounts now open My bookings; vendors receive requests and send decisions/replies in Reservations. Named table bookings also require vendor confirmation. See [service booking requests](service-booking-requests.md) for availability rules, persistence and verification.

### Client account entry (2026-12-06)

On the visitor homepage, signed-in customers see a Profile button in the former Sign in position. It opens a compact menu with their name and email, booking replies, table reservations and Sign out. Google connection appears only when configured. Booking and reservation details open in the menu when selected. Signing in returns customers to the homepage; old account links return home and open the relevant menu view. Signed-out visitors still see Sign in.

The homepage navigation now leaves My bookings in the Profile menu. At phone and tablet widths, the navigation button opens a right-side panel with a backdrop and close button; links close the panel when selected.

The dashboard now has a visible Sign in link at the top right, with the Bay of Bengal note moved below the header. Signed-in customers see My account, which opens their booking requests and owner replies. The existing email/password login accepts Gmail addresses. Continue with Google is implemented for clients and requires a configured GOOGLE_CLIENT_ID; existing accounts can connect Google explicitly from My account. See [panel deployment troubleshooting](panels.md#client-sign-in-and-missing-contact-controls) for local/production differences.


### Homepage service discovery — 2026-12-12

The Start Here area now highlights five visitor choices with light cards, category-colored icons, descriptive service names and clear actions: stays, food, island rides, sea activities and boat travel. Existing service routes are unchanged. Mobile shows all five cards in a two-column grid with a full-width boat-travel card, replacing the horizontal swipe strip. Keyboard focus, touch targets and reduced-motion preferences are supported; the beach animation control sits above the measured service dock.

### Emergency button — 2026-12-14

The compact dark-red Emergency button stays fixed 20px from the viewport's bottom and right edges, with mobile safe-area offsets where needed. It has no movement animation and yields to the open mobile navigation menu. Its dialog and emergency links are unchanged.

### Watch Through Your Eyes, Phase 1 — 2026-12-14

Open **Stay → View property & services → Watch Through Your Eyes** or use the same button on an approved hotel’s Explorer business page. The dialog loads Pannellum 2.5.7 and the bundled 4096 × 2048 demo on demand. Drag, swipe or use the arrow keys to look around. Use pinch or the zoom buttons to zoom. The fullscreen button expands the dialog on browsers that cannot open native fullscreen. If interactive rendering fails, the dialog offers a retry and a link to the original image.

Every hotel demo uses the same bundled photo of the ALMA Correlator Facility in Chile, taken by Matthew Petroff and licensed under CC BY-SA 3.0. [Photo credit](https://pannellum.org/documentation/examples/title-author/) · [License](https://creativecommons.org/licenses/by-sa/3.0/)

### Watch Through Your Eyes, Phase 2 — 2026-12-14

The same hotel entry opens a five-scene demo. The arrows connect Exterior, Reception, Corridor, Standard Room and Deluxe Room in both directions. The scene menu jumps directly to any scene. Transitions fade in Pannellum and switch immediately when the visitor prefers reduced motion. The existing zoom, fullscreen and touch navigation are available throughout the tour.

The demo uses five bundled 4096 × 2048 sample panoramas from the Pannellum project. The scene labels describe stops in the demo, and each image is credited to Matthew Petroff with a link to its source. [Pannellum tour examples](https://pannellum.org/documentation/examples/tour/) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

`src/client/src/hotel-demo-tour.js` contains scene IDs, labels, image URLs, credits, initial camera angles, and directional links with yaw and pitch coordinates. `WatchThroughYourEyes` accepts the same tour shape as a prop. A future vendor editor can supply this configuration independently of the viewer.
