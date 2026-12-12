# PlasticLoop historical geography view

## Homepage photo archive (updated 12 December 2026)

**Saint Martin Through the Years** replaces the homepage “How Dweep One serves you” process cards. Its caption invites visitors to explore the island from the 1990s to today. The existing `GET /api/plasticloop-history` endpoint now supplies up to 30 published photos, sorted by year, known month/date and then slot, with a two-second automatic carousel. The counter and previous/next/pause footer are removed. Photos automatically advance every two seconds while the tab is visible, without hover/focus pauses; reduced-motion preferences disable the animated entrance effects. The next image is prefetched. The public page needs no login, refreshes the archive every minute/on window focus, and shows distinct empty, loading and error states. Photos fill the full carousel frame using centered cover sizing, cropping edges as needed to avoid letterboxing.

Super admin owners start from **Home → Saint Martin Through the Years → Add carousel photos**, or open **Island history**. The upload form now asks for a photo, a short tagline, optional photo source and optional month/year, with a side-by-side preview and **Publish** button. Publishing uploads and inserts an immediately public record in one action (`upload-publish`), automatically selecting a free carousel slot. JPEG, PNG and WebP up to 3 MiB remain supported. The compact list shows thumbnails, taglines, publication status and Edit/Publish/Unpublish/Delete controls, including older drafts. Existing dated/source-attributed records are preserved. New simplified records store the selected month as `YYYY-MM` and derive its year, or keep an unknown (`null`) year if left blank; no source attribution is invented; the public carousel omits those fields and does not repeat the tagline as a caption. Undated photos sort first, by slot, followed by dated photos chronologically. The unique published-slot index rejects concurrent collisions; failed inserts clean up the uploaded asset. Owner authorization, revision guards for existing records and the 30-photo limit remain enforced.

Records remain in MongoDB `plasticLoopHistory`; uploads retain dedicated Cloudinary IDs. The owner-only `GET/POST /api/admin-plasticloop-history` endpoint preserves revision checks and existing asset cleanup. No migration or seeded photos are needed. Historical photographs must be supplied and verified by the administrator; visual comparison alone does not establish plastic-related causation.

Validation: 117 tests passed (five database-dependent skips), including date/slot validation and chronological public query checks. All-panel production build and routing passed. Live photo upload/publishing and browser carousel review remain manual checks; browser access was unavailable in this session.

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

T-056 verification: all three production panel builds and six history tests pass, covering direct publication, unknown-date metadata, capacity limits, upload cleanup on slot conflict and unauthenticated rejection. Live upload/browser verification was not performed.

T-057: The carousel editor overrides the shared auto-fit form grid with one full-width track. Its preview and fields align at the top; Publish aligns with the fields. Below 600px they stack without the desktop button offset. This prevents the upload controls from being squeezed into one narrow shared-grid column.

T-058: Upload supports an optional native month/year field (1850 to the current month). Invalid/future months are rejected before uploading. No day is invented or stored for month-only input; admin and client display labels such as “April 1998”. Existing year-only and exact-date records remain supported. Seven carousel tests and all-panel production builds passed; browser/live upload review remains pending.

T-059: Explicit full-width photo frames and absolutely positioned cover images remove both letterboxing and the max-height/aspect-ratio side gap. Slides advance every 2.5 seconds; existing pause, focus, hover, hidden-tab and reduced-motion behavior remains.

T-060: Photos alternate among a gentle zoom-out, horizontal glide and vertical rise, each with a 750ms fade/eased entrance. The frame clips movement and images stay oversized during translation to avoid exposed edge gaps. The slide interval remains 2.5 seconds. Transitions run only with no reduced-motion preference; existing pause behavior remains.

T-061: Each compact photo row has Edit, revealing tagline, optional month/year, optional replacement image with preview, Save changes and Cancel. It reuses owner-only save/replace APIs with revision protection and existing asset cleanup. Published records stay published; the public carousel picks up updates on its next refresh. Unchanged exact dates, year-only metadata, independent legacy descriptions, source credits and slots are preserved. Eight carousel tests and all three production builds passed; live browser/upload verification remains pending.

T-062: Removed the entire control footer while retaining photo captions/dates. A stable two-second interval starts once multiple photos load; hovering/focusing no longer stalls it and slide changes do not recreate the timer. Hidden tabs still pause. Added the PlasticLoop heading “A cleaner shore. A brighter tomorrow.” Eight carousel tests and all-panel production builds passed; browser timing/visual verification remains pending.

T-063: Upload and Edit include Photo source (optional), supporting photographer/archive/website credits up to 300 characters. Supplied credits are trimmed and validated before upload, saved with the photo, and displayed by the existing public carousel source label. Edit can replace or clear the credit; omitted source fields preserve legacy credits. Nine carousel tests and all three production builds passed; browser/live upload verification remains pending.
