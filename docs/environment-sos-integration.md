# Phase 8: environment and Island SOS map boundaries

## PlasticLoop

For sample assignments, run `node --env-file-if-exists=.env.local scripts/seed-demo-collectors.js --apply` against the intended database (omit `--apply` to preview). It creates five fictional `(Demo)` collector-only accounts with reserved `example.invalid` emails, using existing account transactions. Repeating it preserves matching accounts; conflicting or suspended accounts abort the batch. Random passwords are not retained: these are assignment fixtures, not shared logins. Refresh the super admin PlasticLoop page to see them in the collector dropdown; an owner can suspend them through team management when finished.

The Island Explorer layer menu can request `GET /api/waste-map`, filter approved generalized areas by waste category and report status, and toggle their markers. The public response groups only consented, reviewed `approved` or `completed` reports into approximately 1 km cells. A category/status cell needs at least three reports before it appears; reporter details, raw coordinates, report IDs and exact dates are omitted. Density display is available only with at least 30 included reports across five visible groups. `GET /api/admin-waste-map` returns exact report locations to the super-admin owner and each collector's assigned reports to that collector.

Signed-in customer accounts can submit a waste category, optional description, up to three JPEG/PNG/WebP photos (3 MiB each), and either high-accuracy browser GPS or a supported HTTPS Google Maps link. The server takes reporter ID, name and email from the authenticated session; the account email is the contact fallback because customer accounts have no required phone field. The form shows that email and blocks submission when it is missing. Photo uploads use the existing Cloudinary service one at a time after report creation; only the report owner can attach them, and a database condition limits saved photos to three. If a photo fails, the report remains saved and the form offers a retry for remaining photos. Existing reports need no migration.

The server records reporting time in `createdAt` alongside private contact details, coordinates where available, reported accuracy, source and the Google Maps URL in `wasteReports`. Explicit coordinates from a Maps URL are stored when present; shortened or place links remain usable without coordinates. Submissions begin as pending. Reporter identity, photos, description and exact submission time stay out of the public waste map response; owners and assigned collectors can view them. Public consent is effective only for reports with coordinates. The visitor previews the navigation link before submitting. A super admin owner can open exact locations, assign a report to an active collector teammate, and approve a consented island report with coordinates for privacy grouped public display; collectors see only their assigned reports. Admin cleanup status management is implemented below; public report tracking remains pending. Links without coordinates cannot produce Explorer markers.

## Super Admin cleanup management (14 December 2026)

The existing PlasticLoop admin screen displays reporter contacts, map links/coordinates, descriptions and before/after photos. Super Admin owners record manual collector updates using Submitted (`pending`) → Approved → Cleanup in Progress (`in_progress`) → Cleaned & Confirmed (`completed`). Submitted, Approved and In Progress reports can also be Rejected; completed and rejected reports are terminal. All transitions require remarks; cleanup confirmation also requires at least one after-cleanup photo. Owners upload up to three JPEG/PNG/WebP cleanup photos, each up to 3 MiB, through existing Cloudinary handling. Collector accounts cannot change status or upload cleanup evidence; no new collector interface or login was added.

Status changes append actor, timestamp, previous/new status and remarks to `statusHistory`; confirmation records `cleanedAt` and `confirmedBy`. Revision checks reject concurrent/stale updates, including uploads; losing uploads are cleaned up. Existing reports retain their fields and statuses without a migration; unavailable historical transitions are not invented. Workflow approval is separate from public map consent/review. The existing map publication action retains its privacy checks and records approval history when advancing a Submitted report. Public maps exclude remarks and photos and continue to generalize eligible in-progress reports as approved areas.

Verification covers lifecycle, terminal states, required remarks/evidence, owner authorization, image validation, upload limits/failures and stale update cleanup. Live Cloudinary and database/browser checks remain deployment verification steps.

## My Waste Reports

Signed-in customers can open **Profile → My Waste Reports** to see their submissions, locations, current statuses, timeline, admin remarks and original and cleanup photos. The open view checks for updates every 15 seconds while visible and refreshes when the tab becomes visible again. Older reports can be reached from the same view.

`GET /api/waste-reports` uses the customer ID from the session to select reports, including when requesting an older page. Reports created before account ownership was recorded remain available to admins. The customer response omits staff identifiers and internal review fields.

## Historical geography

`client/public/history/manifest.json` is pending with zero snapshots. The comparison component requires at least three approved images with the same WGS84 bounds and pixel dimensions, reviewer/date, acquisition date, source URL, license, resolution and limitations. When reviewed assets are added, two dated images can be compared side by side at a shared extent; the waste layer remains separate. The UI states that tide, cloud, season and source differences cannot establish land loss. No fabricated historical view or shoreline metric is published.

## Island SOS

`/#/island-sos` extends the existing emergency links with a dated, cached directory. On 28 November 2026, the [Department of Disaster Management service page](https://rapid.ddm.gov.bd/service/list) was checked for national emergency service **999** and disaster warnings **1090**. These are source checks, not a claim that an island facility is open. The route shows verification and cache times and states that opening it or calling does not automatically dispatch or share a map location.

Only approved Phase 7 `emergency` places may appear as map facilities. The three OSM emergency points remain unverified and are excluded. A successful directory load caches contacts and approved facilities separately in local storage; a small service worker caches the SOS page shell and source file for offline reopening. Offline views preserve their original cache times and label their content as cached. No facility has been curated or published in this repository.

## Checks and remaining work

Focused tests cover waste privacy, category/status filtering and the visible-density threshold, exact-location permission, historical alignment and metadata, SOS source validation and offline cache reuse. A production-preview Edge check reopened the SOS route offline after a prior load and showed the two cached contacts with the offline label. On 28 November 2026, `npm.cmd test` passed (40 passed, 2 skipped), `npm.cmd run build` passed, and `npm.cmd run test:routing` passed. Live MongoDB report reads remain untested because the configured database failed DNS lookup in Phase 7. Release needs approved report workflow/data, collector grants, three licensed and aligned historical images, and reviewed island emergency facilities.
