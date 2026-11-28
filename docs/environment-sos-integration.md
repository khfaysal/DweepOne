# Phase 8: environment and Island SOS map boundaries

## PlasticLoop

The Island Explorer layer menu can request `GET /api/waste-map`, filter approved generalized areas by waste category and report status, and toggle their markers. The public response groups only consented, reviewed `approved` or `completed` reports into approximately 1 km cells. A category/status cell needs at least three reports before it appears; reporter details, raw coordinates, report IDs and exact dates are omitted. Density display is available only with at least 30 included reports across five visible groups. `GET /api/admin-waste-map` can return exact report coordinates only to a signed-in super-admin owner. No collector role or assignment permission exists, so collector access remains pending.

The `wasteReports` read contract has indexes for approved map reads and GeoJSON. There is **no report submission, tracking, moderation or collector workflow in the repository**, and no report seed. The layer links to the existing Island Essentials information page and says the workflow is pending. It does not imply that a public report can be submitted or tracked yet. Future writers must populate `geometry`, `category`, `status`, `publicMapConsent` and `review.status` and obtain explicit location-publication consent before this layer can show data.

## Historical geography

`client/public/history/manifest.json` is pending with zero snapshots. The comparison component requires at least three approved images with the same WGS84 bounds and pixel dimensions, reviewer/date, acquisition date, source URL, license, resolution and limitations. When reviewed assets are added, two dated images can be compared side by side at a shared extent; the waste layer remains separate. The UI states that tide, cloud, season and source differences cannot establish land loss. No fabricated historical view or shoreline metric is published.

## Island SOS

`/#/island-sos` extends the existing emergency links with a dated, cached directory. On 28 November 2026, the [Department of Disaster Management service page](https://rapid.ddm.gov.bd/service/list) was checked for national emergency service **999** and disaster warnings **1090**. These are source checks, not a claim that an island facility is open. The route shows verification and cache times and states that opening it or calling does not automatically dispatch or share a map location.

Only approved Phase 7 `emergency` places may appear as map facilities. The three OSM emergency points remain unverified and are excluded. A successful directory load caches contacts and approved facilities separately in local storage; a small service worker caches the SOS page shell and source file for offline reopening. Offline views preserve their original cache times and label their content as cached. No facility has been curated or published in this repository.

## Checks and remaining work

Focused tests cover waste privacy, category/status filtering and the visible-density threshold, exact-location permission, historical alignment and metadata, SOS source validation and offline cache reuse. A production-preview Edge check reopened the SOS route offline after a prior load and showed the two cached contacts with the offline label. On 28 November 2026, `npm.cmd test` passed (40 passed, 2 skipped), `npm.cmd run build` passed, and `npm.cmd run test:routing` passed. Live MongoDB report reads remain untested because the configured database failed DNS lookup in Phase 7. Release needs approved report workflow/data, collector grants, three licensed and aligned historical images, and reviewed island emergency facilities.
