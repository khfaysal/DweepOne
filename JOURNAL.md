# DweepOne development journal

**As of 14 December 2026 (Asia/Dhaka).** The implementation baseline is local `dev1` at [`fc43e4d`](https://github.com/khfaysal/DweepOne/commit/fc43e4d). The working tree was clean before the journal changes. The other refs below are the locally available Git refs. **Implemented** means present in the named revision. **Ongoing** means implementation or acceptance work remains open. **Planned** means future scope. **TBD** marks missing evidence, ownership, dates or decisions.

## Project overview and objectives

DweepOne is a tourism and island information prototype for Saint Martin’s Island and Chera Dwip. It gives visitors a way to discover services, request bookings, and read travel, geography and safety information. Vendor tools help local operators manage approved offerings and requests. The Super Admin panel supports account oversight, business and map review, and publication. PlasticLoop supports waste reporting and cleanup coordination. The project also provides an evidence trail for university evaluation. [Project overview](docs%20of%20project/01-Project-Overview/purpose-scope-and-stakeholders.md) · [Requirements and traceability](docs%20of%20project/02-Requirements/requirements-traceability-matrix.md)

## Team contributions

Git author metadata records two contributors. Git uses both **Kamrul Hasan** and **Kamrul Hasan Faysal** for the same author identity. Commit references identify repository work and provide no evidence of individual effort outside Git. [Team coordination](docs/work-tracker.md)

| Contributor | Representative contributions on `dev1` | Commit evidence |
| --- | --- | --- |
| Kamrul Hasan Faysal | Initial visitor interface, MongoDB Atlas and Cloudinary integration, vendor and Super Admin panels, and routing across the three panels | [`85cfc1a`](https://github.com/khfaysal/DweepOne/commit/85cfc1a), [`98f1bd2`](https://github.com/khfaysal/DweepOne/commit/98f1bd2), [`4b20188`](https://github.com/khfaysal/DweepOne/commit/4b20188), [`d100449`](https://github.com/khfaysal/DweepOne/commit/d100449) |
| Kamrul Hasan Faysal | Visitor arrival counter, restaurant table workflow, service requests and vendor contact, Google sign-in and travel notices, and admin carousel refinements | [`5427531`](https://github.com/khfaysal/DweepOne/commit/5427531), [`a7c6073`](https://github.com/khfaysal/DweepOne/commit/a7c6073), [`85fa978`](https://github.com/khfaysal/DweepOne/commit/85fa978), [`1e03e3a`](https://github.com/khfaysal/DweepOne/commit/1e03e3a), [`50f1d0a`](https://github.com/khfaysal/DweepOne/commit/50f1d0a) |
| Md Nadim Mahmud | Explorer interface and map API integration, geography and POI preparation, and map discovery and review workflows | [`b9043e2`](https://github.com/khfaysal/DweepOne/commit/b9043e2), [`afcc85c`](https://github.com/khfaysal/DweepOne/commit/afcc85c), [`d06f4e4`](https://github.com/khfaysal/DweepOne/commit/d06f4e4), [`dab7705`](https://github.com/khfaysal/DweepOne/commit/dab7705) |
| Md Nadim Mahmud | PlasticLoop and SOS map layers, historical photo publishing, PlasticLoop changes in Super Admin, and integration conflict resolution | [`ab60c25`](https://github.com/khfaysal/DweepOne/commit/ab60c25), [`2352b94`](https://github.com/khfaysal/DweepOne/commit/2352b94), [`b9416ec`](https://github.com/khfaysal/DweepOne/commit/b9416ec), [`7b7c9d6`](https://github.com/khfaysal/DweepOne/commit/7b7c9d6) |

## Stakeholders, requirements and feedback

The register records roles and requirements supported by the source and academic requirements. Named contacts for external roles, stakeholder interviews, meeting minutes, field feedback and formal acceptance are **TBD**. [Stakeholder overview](docs%20of%20project/01-Project-Overview/purpose-scope-and-stakeholders.md) · [Academic SRS](docs%20of%20project/02-Requirements/software-requirements-specification.md)

| Stakeholder | Requirements or expectations | Recorded feedback or decision |
| --- | --- | --- |
| Visitors and signed-in customers | Public catalogs, travel notices, island discovery, SOS information, waste reporting, and status for submitted service or table requests | Direct feedback and usability acceptance: TBD |
| Local service vendors | Maintain approved listings and inventory, and respond to customer requests | Operator feedback and availability practices: TBD |
| Super Admin owners, reviewers and support staff | Role-scoped account, business, place and publication workflows | Operational acceptance: TBD |
| Waste collectors | Access assigned reports and coordinate cleanup with the administrator | Field process and collector feedback: TBD |
| Ship operators and relevant authorities | Validate arrival evidence and define authorized ticket or boarding workflows | Participating operators, permissions and integration terms: TBD |
| Project requester and academic evaluators | Review architecture, traceable requirements, diagrams and a reproducible demonstration | The tracker records requester approval to generate the documentation pack. Evaluator comments, grades and sign-off: TBD. [Documentation decision](docs%20of%20project/90-Developer-Reference/Project-Management/documentation-work-tracker.md) |

## Development chronology

| Date | Activity and milestone | Git evidence |
| --- | --- | --- |
| 17–22 Nov 2026 | Initial site commits, visitor interface, database/media integration, and vendor and Super Admin panels | [`54958ba`](https://github.com/khfaysal/DweepOne/commit/54958ba), [`98f1bd2`](https://github.com/khfaysal/DweepOne/commit/98f1bd2), [`4b20188`](https://github.com/khfaysal/DweepOne/commit/4b20188) |
| 25–30 Nov 2026 | Consolidated panel routing, Explorer interface and map APIs, PlasticLoop and SOS layers, and imagery/terrain configuration | [`d100449`](https://github.com/khfaysal/DweepOne/commit/d100449), [`b9043e2`](https://github.com/khfaysal/DweepOne/commit/b9043e2), [`ab60c25`](https://github.com/khfaysal/DweepOne/commit/ab60c25), [`e326ca9`](https://github.com/khfaysal/DweepOne/commit/e326ca9) |
| 1–2 Dec 2026 | Added POI data and discovery, PlasticLoop photo publishing, a restaurant table workflow and the daily arrival counter. Resolved conflicts across the workstreams. | [`dab7705`](https://github.com/khfaysal/DweepOne/commit/dab7705), [`2352b94`](https://github.com/khfaysal/DweepOne/commit/2352b94), [`a7c6073`](https://github.com/khfaysal/DweepOne/commit/a7c6073), [`8b34fe9`](https://github.com/khfaysal/DweepOne/commit/8b34fe9), [`7b7c9d6`](https://github.com/khfaysal/DweepOne/commit/7b7c9d6) |
| 6–12 Dec 2026 | Added visitor service requests and business contacts, travel notices, Google sign-in, and carousel refinements. PR #30 is the recorded `dev1` baseline merge. | [`85fa978`](https://github.com/khfaysal/DweepOne/commit/85fa978), [`1e03e3a`](https://github.com/khfaysal/DweepOne/commit/1e03e3a), [`50f1d0a`](https://github.com/khfaysal/DweepOne/commit/50f1d0a), [`fc43e4d`](https://github.com/khfaysal/DweepOne/commit/fc43e4d) |
| 13–14 Dec 2026 | Later profile and PlasticLoop work appears on `dev`. The hotel panorama phases appear on `vt` and are documented separately below. | [`7402519`](https://github.com/khfaysal/DweepOne/commit/7402519), [`0bb6276`](https://github.com/khfaysal/DweepOne/commit/0bb6276), [`bc27608`](https://github.com/khfaysal/DweepOne/commit/bc27608) |

## Module progress on `dev1`

| Module | Status and milestone | Evidence |
| --- | --- | --- |
| Visitor, authentication and vendor administration | **Implemented.** Service catalogs, password sessions, configurable customer Google sign-in, vendor applications and inventory, and role-based admin review. **Ongoing.** Live sign-in and cross-panel verification. | [Accounts](docs/accounts.md), [Panels](docs/panels.md) |
| Reservations | **Implemented.** Vendor inventory bookings, customer service requests and named restaurant table requests are separate flows. The customer flows require vendor confirmation. **Ongoing.** Database and browser acceptance. | [Service requests](docs/service-booking-requests.md), [Table reservations](docs/restaurant-reservations.md) |
| Explorer, POIs and SOS | **Implemented.** Cesium map, bundled OSM context, reviewed-place workflow, and a cached SOS directory. **Ongoing.** Ten approved POIs are not demonstrated, imported POIs are unverified, and verified island emergency facilities and live provider coverage are TBD. | [Island Explorer](docs/island-explorer.md), [Environment and SOS](docs/environment-sos-integration.md) |
| PlasticLoop | **Implemented.** Public report intake, admin review and assignment, access to assigned reports, and generalized public grouping. **Ongoing on `dev1`.** Signed-in intake, cleanup proof and customer tracking are in later `dev` commits. | [Report endpoint](src/server/routes/waste-reports.js), [Admin endpoint](src/server/routes/admin-waste-map.js) |
| Notices, photos and SeaRoute | **Implemented.** Admin travel notices and the island photo carousel. SeaRoute records self-reported QR arrivals. **Ongoing.** Live publication checks and trusted arrival verification. | [Travel notices](docs/travel-notices.md), [Photo carousel](docs/plasticloop-geography.md), [Arrival counter](docs%20of%20project/06-Feature-Documentation/18-arrival-counter.md) |
| Historical geography and ship tracking | **Ongoing.** GIS comparison code exists and the snapshot manifest is empty. **Planned.** Authorized ticket, boarding and return tracking. | [Snapshot manifest](src/client/public/history/manifest.json), [Passenger tracking design](docs/ship-passenger-tracking.md) |

## Architecture and technical decisions

- **Deployment.** React/Vite builds the visitor, vendor and Super Admin panels for one Vercel origin. The local adapter and deployed routes use the same Node handlers. Rewrites group multiple logical endpoints behind shared functions. [Architecture diagram](docs%20of%20project/11-Diagrams/D01-system-architecture.md) · [Routing configuration](vercel.json)
- **Data and access.** MongoDB stores account, booking and content metadata. Cloudinary delivers images. Server-side session, role and ownership checks protect private records. Booking flows use idempotency or transaction checks where applicable. [Data boundaries](docs%20of%20project/03-Architecture/backend-and-data-boundaries.md) · [Transactions and indexes](docs%20of%20project/04-Database/relationships-indexes-and-transactions.md)
- **Geography and privacy.** Cesium loads on demand and falls back to local geographic context when optional providers fail. PlasticLoop only publishes eligible reviewed reports in coarse groups with at least three entries. [Map fallbacks](docs%20of%20project/11-Diagrams/D16-map-provider-and-data-fallback-flow.md) · [Waste privacy flow](docs%20of%20project/11-Diagrams/D13-waste-privacy-and-assignment-flow.md)

## Read-only branch review

| Ref | Observed commit and relationship to local `dev1` |
| --- | --- |
| `origin/dev1` | [`7b7c9d6`](https://github.com/khfaysal/DweepOne/commit/7b7c9d6) is an ancestor. Local `dev1` is 13 commits ahead and has no configured upstream. |
| `master`, `origin/master` | Local `master` is at [`27e7358`](https://github.com/khfaysal/DweepOne/commit/27e7358). Cached `origin/master` and local `dev1` both point to `fc43e4d`. |
| `dev`, `origin/dev` | Both point to [`0bb6276`](https://github.com/khfaysal/DweepOne/commit/0bb6276), six commits after `dev1`. Md Nadim Mahmud added profile navigation and UI fixes, then signed-in waste reporting and photos, admin cleanup evidence/history, and private customer report tracking. [Signed-in reporting](https://github.com/khfaysal/DweepOne/commit/c9bf2ac) · [Cleanup verification](https://github.com/khfaysal/DweepOne/commit/22c9334) |
| `vt`, `origin/vt` | Both point to [`bc27608`](https://github.com/khfaysal/DweepOne/commit/bc27608), eight commits after `dev1`, including two panorama commits beyond `dev`. |

### `vt` — Watch Through Your Eyes

| Phase | Implemented on `vt` | Commit and recorded verification |
| --- | --- | --- |
| 1 · 14 Dec 2026 | Md Nadim Mahmud added a hotel details entry and a Pannellum viewer with one credited demo panorama, drag/swipe, zoom, fullscreen fallback and load recovery. | [`69517ac`](https://github.com/khfaysal/DweepOne/commit/69517ac). T-075 records 130 passed, five skipped, build/routing passed, and Chrome interaction checks. Native fullscreen was denied in headless Chrome and the fallback worked. |
| 2 · 14 Dec 2026 | Md Nadim Mahmud added five credited demo scenes (Exterior, Reception, Corridor, Standard Room and Deluxe Room), reversible hotspots, a scene selector, fades and reusable scene configuration. | [`bc27608`](https://github.com/khfaysal/DweepOne/commit/bc27608). T-076 records 131 passed, five skipped, build/routing passed, and Chrome checks including 320px touch navigation, zoom, expanded view and image retry. |

These are branch-specific results recorded in the [`vt` work tracker](https://github.com/khfaysal/DweepOne/blob/bc27608/docs/work-tracker.md). Vendor-managed panorama content and hybrid 3D remain future scope. Acceptance and timing are TBD.

## Challenges and open decisions

| Challenge | Response and remaining work |
| --- | --- |
| Merge conflicts across panels and Explorer changes | The conflict-resolution commit is in `dev1` history. Further branch integration is a separate team decision. [`7b7c9d6`](https://github.com/khfaysal/DweepOne/commit/7b7c9d6) |
| External provider and field data gaps | Local geography fallbacks and review gates support interaction. Verify provider access, approved POIs and SOS locations. Acquire licensed, aligned historical imagery before evaluating the GIS comparison. [Explorer limitations](docs/island-explorer.md) |
| Evidence quality for arrivals and cleanup | The self-reported arrival counter has no authorized boarding integration. `dev1` uses private report access and grouped public locations. `dev` adds authenticated reporting and admin cleanup verification, with live uploads and data verification still TBD. [Risk register](docs%20of%20project/07-Validation-and-Security/risks-limitations-and-unverified-assumptions.md) |

## Testing and QA

| Evidence scope | Recorded results |
| --- | --- |
| Fresh `dev1` check, 14 Dec 2026, Node 24.14.1 | `npm test` discovered 127 cases. 122 passed, zero failed and five MongoDB integration cases were skipped. `npm run build` passed for all three panels. `npm run test:routing` passed its one local case. |
| Academic audit at `6fcffe6`, 12 Dec 2026 | 117 passed and five skipped across 122 app cases. The separate routing case and three-panel production build passed. The pack records 17 of 17 Mermaid syntax checks passing. [Raw logs](docs%20of%20project/99-Testing-and-Evidence/Planning-Archive/evidence/) · [Quality report](docs%20of%20project/99-Testing-and-Evidence/QA/documentation-quality-report.md) |
| `vt` branch verification | Historical T-075 and T-076 results are recorded above. This journal run tested `dev1`. |

The skipped cases cover MongoDB accounts, dashboards, Google sign-in, service requests and table reservations. Production deployment, live provider flows, device accessibility and field acceptance remain unverified in this journal run. [Manual test plan](docs%20of%20project/99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md)

## Academic documentation progress

The academic pack includes an SRS and traceability matrix, 20 feature chapters, 17 explained Mermaid diagrams, database and API references, QA logs, a demo/viva guide and 11 local issue drafts. It records `6fcffe6` as its audited baseline. Mechanical checks passed. Human review, diagram rendering review, academic acceptance and submission details are **TBD**. [Academic index](docs%20of%20project/README.md) · [Teacher evaluation guide](docs%20of%20project/06-Teacher-Presentation/teacher-evaluation-guide.md)

## Roadmap

1. **Ongoing:** Run skipped database cases against a disposable replica set. Record browser, accessibility, offline, provider and deployment acceptance evidence.
2. **Ongoing:** Review branch differences and agree which PlasticLoop and tour changes should be integrated. Review the academic pack against the chosen baseline.
3. **Planned:** Curate approved POIs, verify island SOS facilities, and acquire licensed, aligned GIS imagery.
4. **Planned:** Assess authorized boarding/return integration and decide how vendors would manage real hotel panorama content. Owners, dates and approval criteria are TBD. [Proposed issue backlog](docs%20of%20project/90-Developer-Reference/Project-Management/proposed-issue-backlog.md)

## Future journal entry template

```markdown
### YYYY-MM-DD — Task name

- Branch and baseline commit:
- Contributors, tracker item, commit or PR:
- Stakeholder requirement and feedback (with source, or TBD):
- Module changes and status (implemented, ongoing or planned):
- Design decisions, challenges and resolutions:
- Verification (command, commit, environment, result and skips):
- Open items, owner and next milestone (or TBD):
- Evidence links:
```

### 2026-12-14 — Resolve dev/master conflict and remove duplicate docs journal

- Branch: `dev`; baselines `4d9d58a` and incoming `origin/master` at `4a2286d`. Contributor: Codex; T-077.
- User requested removing `docs of project/Journal.md` and resolving the pull-request conflict. Removed that file and its README link. Preserved this separate root journal introduced by master and repaired links to moved documentation.
- Combined both sides of the work-tracker conflict, retaining documentation and virtual-tour records. Incoming master features are present in the local merge result; merge commit and push remain for the user.
- Verification: `npm test` 131 passed, zero failed, five skipped; all three production builds and one routing test passed. Documentation links/gallery checks passed. No live database/provider or new browser verification claimed. Merge staged with no unresolved paths; user commit/push pending.

### 2026-12-14 — T-078 · Revise the SRS and rebuild its diagrams

- Codex worked on `dev` at [`ae22587`](https://github.com/khfaysal/DweepOne/commit/ae22587) after a fast-forward from `0bb6276`. Ready for review locally. Commit and PR are TBD.
- Rebuilt all six figures from the supplied Word specification as editable SVGs. The [project overview](docs%20of%20project/01-Project-Overview/README.md) links the new Word and PDF editions, use case, activity, sequence and class diagrams, and both logical ERDs. The supplied file is unchanged.
- Updated requirements and use cases for authenticated reporting, owner-confirmed cleanup, customer tracking and the merged five-scene tour demo. Property-specific tour management and booking integration remain planned.
- Microsoft Word and the PDF each rendered 10 pages. Checked page layouts, all 31 requirement and use case IDs, embedded figures and descriptions, 331 searchable diagram labels and eight local links. All three panel builds and routing passed. The test suite passed 131 cases and skipped five MongoDB integration cases. Live database, provider and deployment verification remain TBD.

### 2026-12-14 — T-079 · Expand the functional requirement diagrams

- Codex updated the SRS on `dev` at [`ae22587`](https://github.com/khfaysal/DweepOne/commit/ae22587). Ready for local review. Commit and PR are TBD.
- Added 20 workflow figures to the six core diagrams. The [SVG index](docs%20of%20project/01-Project-Overview/SRS/diagrams/README.md) and page 11 of the SRS map FR01–FR15 to the relevant figures. FR16 remains planned. Clarified the IslandSOS data sources and cache behavior in FR12.
- Word and PDF each rendered 21 pages. Checked all 26 embedded SVGs and PNG fallbacks, 644 searchable labels, 79 internal links and the printed page references. The original Desktop document is unchanged.
- All three panel builds and routing passed. Vite warned about a client chunk over 500 kB. The test suite passed 131 cases and skipped five MongoDB integration cases. Live integrations and deployment verification remain TBD.

### 2026-12-14 — T-080 · Customize the capstone presentation

- Codex prepared the [eight-slide PowerPoint and PDF](docs%20of%20project/06-Teacher-Presentation/README.md) on `dev` at [`ae22587`](https://github.com/khfaysal/DweepOne/commit/ae22587). Ready for local review. Commit and PR are TBD.
- Applied the site's branding, Georgia, DM Sans and Manrope. Added a map from local geography, a screenshot of the demo tour, service photos and diagrams for PlasticLoop and the shared API. Preserved both presenters' timings and the original Desktop file.
- PowerPoint recognized both embedded fonts and exported eight pages. Checked all slide layouts, all 103 text boxes in the PDF, the three map markers and 240 seconds of speaker timings.
- All three production builds and the routing test passed. Vite flagged a client chunk above 500 kB. The test suite passed 131 cases and skipped five MongoDB integration cases. Live services remain unverified.
