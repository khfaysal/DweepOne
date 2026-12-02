# PlasticLoop historical geography view

## Phase 1 homepage carousel (2 December 2026)

The homepage now reads `GET /api/plasticloop-history` and displays up to three published historical images in slots 1–3. Super Admin manages drafts, metadata, image replacement, publication and deletion at `GET/POST /api/admin-plasticloop-history`. Records live in MongoDB `plasticLoopHistory`; image files use dedicated Cloudinary IDs. Year, acquisition date, caption and source are required. There are no seeded images: the carousel stays empty until an authorized admin uploads sourced material. This visual comparison does not support claims about plastic-related causation. The geographic comparison and waste workflows below remain future work.

Status: the historical carousel and public location reporting are implemented, with the [Phase 8 map privacy boundaries](environment-sos-integration.md). No reviewed historical imagery or shoreline analysis is published; collection tracking remains pending.

## Purpose

Let visitors compare how Saint Martin's Island appears in selected years, then optionally see PlasticLoop waste reports or cleanup sites on top of the map. The first release should focus on visible shoreline and vegetation/land-cover change where comparable source imagery exists. Show a year selector, a side-by-side or swipe comparison, and a short explanation of the selected area. This view is educational evidence, not a survey-accurate island boundary or a claim that waste caused a particular change.

This is a small historical-geography view inside PlasticLoop. The earlier capstone proposal called a more advanced georeferenced shoreline-comparison module `CoralLens` and deferred it to a later phase. That broader analysis can still be added later.

## Visitor and staff workflow

1. A visitor opens `PlasticLoop -> Island changes` and chooses two available observation dates. The map keeps the same center, scale and orientation for both views.
2. The map shows the source image for each date, an optional reviewed shoreline/land-cover overlay, and a legend for observed change. Every layer displays source, capture date or date range, resolution, processing notes and uncertainty/verification status.
3. The visitor can toggle a **separate** layer of approved PlasticLoop reports and completed cleanups. Public points are generalized to a safe area rather than exposing the reporter's precise location.
4. A content editor imports or reviews source scenes, aligns them to the same coordinate reference, checks cloud and tide/season differences, and publishes only comparisons with adequate provenance. The editor can withdraw or correct a layer while retaining an audit record.

## Data and accuracy rules

- Candidate source: [Copernicus Sentinel-2](https://documentation.dataspace.copernicus.eu/Data/Sentinel2.html) has global imagery from 2015 onward, with bands at 10, 20 and 60 m resolution. Use only dates and scenes actually available and suitable for Saint Martin's Island. Earlier years may use a separately sourced historical archive, clearly marked at its own resolution.
- Compare similar seasons and, where possible, comparable tide and weather conditions. Record the acquisition time, cloud cover, georeferencing method and processing version. A visible waterline can move with tide and waves; it is not automatically a permanent shoreline change. [USGS research](https://pubs.usgs.gov/publication/ofr20251054/full) describes these sources of uncertainty.
- A review-ready shoreline change metric needs a consistent shoreline definition, multiple observations and an uncertainty estimate. The [USGS Digital Shoreline Analysis System](https://www.usgs.gov/software/digital-shoreline-analysis-system-version-6) provides a method for rate and uncertainty calculations if the project later includes quantitative analysis. The initial map should avoid precise erosion rates or area-loss numbers without this work.
- The waste layer and geography layer share map coordinates but stay visually and analytically distinct. Do not infer that a cleanup, reported waste, tourism, erosion or vegetation change caused another event from an overlay alone.
- Show `no comparable data` for a year or area rather than filling a gap with an invented image. Do not label a composite or illustrative reconstruction as a single-date observation.

## Proposed implementation in the current stack

| Part | Responsibility |
| --- | --- |
| Visitor UI in `src/client/` | Timeline, two-date comparison, source panel, map legend, report overlay toggle and mobile fallback |
| Admin/editor UI | Upload or reference approved imagery, review metadata/geometry, publish or withdraw layers |
| API in `api/` and `src/server/` | Serve published snapshots and generalized report points; restrict editor writes and precise report coordinates |
| MongoDB | Store snapshot metadata, source/provenance, geometries, review status and links to approved assets |
| Image/geo assets | Store optimized display imagery and reviewed vector overlays; retain original source references and licensing/attribution |

The initial dataset can be a small curated set of three to five comparable dates. A future phase may automate imagery processing or add measured shoreline-change transects. The map should work as an ordinary 2D comparison even if the planned 3D explorer is unavailable.

## Acceptance checks

- At least three dated snapshots cover the same reviewed area and each shows source, date, resolution and limitations.
- Switching years keeps the map aligned; missing or low-quality imagery is explicitly marked.
- Public waste markers cannot reveal a reporter's exact coordinates or personal details.
- The map remains usable by keyboard and on a small phone, with a text summary of the comparison.
- A source layer can be corrected or withdrawn without silently changing the historical record.
- No numeric land-loss or erosion claim appears without a documented method and uncertainty.

## Team handoff

First select and license/check suitable scenes, then prepare the map assets and metadata, and finally build the UI and API. Assign dataset preparation and interface/API work to separate task rows in `docs/work-tracker.md`, with explicit file ownership before either member edits `src/client/src/main.jsx` or shared styles.
