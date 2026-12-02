# Island Explorer

## Purpose and coverage

The visitor route `/#/island-explorer` provides an interactive map and searchable place list for Saint Martin's Island and Chera Dwip. It frames both mapped islands, shows coastline, roads and footpaths, and offers 2D/3D camera controls, imagery/terrain choices, building extrusion, place clusters and layer filters. The frame is a viewing area, not a legal boundary or navigation chart. The current public place API shows only approved records; the 28 OSM place candidates retained in the geographic snapshot are **unverified development source data**, not approved public markers. Empty place categories do not establish that a service is absent.

## Architecture and setup

React and Vite build the visitor route; CesiumJS renders the globe. Node/Vercel API handlers use MongoDB for reviewed places and approved waste groups. Local, versioned GeoJSON supplies map context; the SOS directory uses a JSON source and an offline service worker. The route and Cesium are lazy loaded. Run `npm install`, copy `.env.example` to root `.env.local`, then run `npm run dev`. Run `npm test`, `npm run test:routing` after a build, and `npm run build` for all panels. A working MongoDB connection is needed for live approved places and waste; the map context, bundled imagery and empty/error list states remain available without it.

| Variable | Use |
| --- | --- |
| `MONGODB_URI`, `MONGODB_DATABASE` | Server-side database connection; never expose to the browser. |
| `VITE_CESIUM_ION_TOKEN` | Optional browser-visible, origin- and asset-restricted token for ion aerial imagery, World Terrain and OSM Buildings. Without it, OSM raster tiles and the bundled overview are used; terrain is an ellipsoid. |
| `VITE_CLIENT_URL`, `VITE_VENDOR_URL`, `VITE_ADMIN_URL` | Panel links for local or deployed origins. |

```mermaid
flowchart LR
  Visitor --> React[React visitor route]
  React --> Cesium[Cesium viewer]
  Cesium --> GeoJSON[Local GeoJSON]
  Cesium --> Imagery[Ion or OSM imagery]
  React --> Places[Reviewed places API]
  React --> Waste[Generalized waste API]
  React --> SOS[SOS directory and cache]
  Places --> MongoDB[(MongoDB)]
  Waste --> MongoDB
```

`IslandExplorer.jsx` hosts `CesiumViewer.jsx`, `LocationExplorer.jsx` and `HistoricalComparison.jsx`. `renderGeography.js` renders reviewed local layers; `buildingLayers.js` owns local extrusions or optional Cesium OSM Buildings, and `landmarkModels.js` validates and loads approved GLB models. `locationMarkers.js` clusters reviewed places. `WasteMapLayer.jsx` handles public generalized groups; `SOSDirectory.jsx` is a separate cached route. Shared server auth governs `places` and `wasteReports`; no migration of existing `businesses`, `inventory` or `bookings` is performed.

```mermaid
flowchart LR
  OSM[Bounded OSM extract] --> Review[Editorial review and validation]
  Review --> Manifest[Versioned manifest and GeoJSON]
  Manifest --> Context[Coastline, roads, footpaths and buildings]
  Candidates[Vendor or admin place submissions] --> Approval[Geography review]
  Approval --> Places[(MongoDB places)]
  Places --> Markers[Public approved markers]
```

## Map rendering and integration

The opening 3D camera descent reaches Saint Martin in approximately 3.5 seconds after the animation starts. Skip is available, and reduced-motion preferences bypass the animation. Initial map loading and imagery streaming depend on the device and network.

Local GeoJSON is validated for geometry, unique OSM IDs and WGS84 coordinate order before rendering. Cesium uses an optional restricted ion token for aerial imagery and World Terrain, with OSM/bundled imagery and ellipsoid fallbacks. The 1,245 mapped building footprints use local extrusion; an unknown height is shown as an illustrative 3 m and is never presented as surveyed. Optional OSM 3D tiles require ion access and have unverified island coverage. The GLB loader accepts only reviewed, licensed models; **none are approved for production**. See [buildings and landmarks](buildings-and-landmarks.md).

`GET /api/places` projects approved places and rechecks linked business approval. `GET/POST /api/vendor-places` accepts owned business submissions; `GET/POST /api/admin-places` requires geography reviewer access and records review/audit actions. Approved business markers open a details route, but online customer booking is unavailable; no booking availability is inferred from map data. See [reviewed places](island-places-backend.md). `GET /api/waste-map` exposes only consented, reviewed groups of at least three reports in approximately 1 km cells; `GET /api/admin-waste-map` limits precise positions to the super-admin owner and assigned collectors. Public submissions and owner approval are implemented; collection tracking remains pending. Historical comparison is gated on three licensed, reviewed, aligned snapshots; the manifest currently has zero. These views do not claim that imagery differences prove land loss. See [environment and SOS boundaries](environment-sos-integration.md).

The `/#/island-sos` route displays source-checked national contacts with verification and cache timestamps. It reuses approved `emergency` places for facilities; no island facility is approved in this repository. Contact and facility caches support offline reopening after a successful load. The directory does not dispatch help or transmit the visitor's location.

```mermaid
sequenceDiagram
  actor Visitor
  participant Explorer as Explorer route
  participant Map as Cesium map
  participant API as Places API
  Visitor->>Explorer: Open map and browse list
  Explorer->>Map: Load local geography and imagery
  Explorer->>API: Request approved places
  API-->>Explorer: Reviewed places or error
  Visitor->>Explorer: Search or filter category
  Explorer->>Map: Update clustered markers
  Visitor->>Explorer: Select place
  Explorer->>Map: Fly to map position
  Explorer-->>Visitor: Source, accuracy and eligible details link
```

With `VITE_CESIUM_ION_TOKEN` in the repository root `.env.local`, the viewer requests Bing Maps Aerial (ion asset 2), Cesium World Terrain (asset 1), and Cesium OSM Buildings (asset 96188). Provider labels remain in a loading state until globe tiles settle or building tiles become visible. Provider errors are shown in map help with the active fallback source. Browser verification of coverage is required for the deployed origin.

## Security, performance and verification

The optional **Test Photorealistic 3D** control uses Cesium's ion-hosted Google 3D Tiles asset (2275207) with the existing token and Google geocoder. It hides the globe while 3D tiles are shown and restores the previous map view on exit or failure. Four oblique coverage views provide wide and reverse angles over Saint Martin and Chera Dwip. Visible tiles do not establish textured buildings or vegetation on either island; coverage requires browser inspection of those views. The mode remains off by default. Its credits are displayed on screen. Local footprints are the initial building source; the map's building inspection control flies to an oblique 2.5 km view.

On 30 November 2026, the locally configured token was detected but ion returned `401 INVALID_TOKEN` for assets 1, 2, 96188, and 2275207. This prevents local verification of Bing imagery, World Terrain, OSM Buildings, and photorealistic mesh coverage until the token is replaced or corrected. The UI shows the actual fallback providers and failure details without displaying credentials.

On 1 December 2026, a fresh token in root `.env.local` returned HTTP 200 for all four asset endpoints. The Google tileset metadata loaded through Cesium; this does not verify textured island coverage. Restart Vite after changing `.env.local` so its browser bundle uses the current token.

Public responses omit private reporter, business owner and internal review fields; role checks run on the server. OSM facilities and unreviewed emergency points are not promoted as verified. The list remains usable when Cesium/WebGL or the places API fails, with retry states. Cesium is loaded only on the explorer route, the viewer and listeners are cleaned up on exit, markers reuse data sources, and tile activity returns to request-render mode after settling. Building tiles have a bounded cache; approved GLB models would load sequentially. [Phase 9 test record](island-explorer-testing.md) reports 41 passing tests, 2 skipped MongoDB integration tests, a passing production build and routing test, and actual asset sizes. No lint script is configured. Browser/device measurements for this final pass and live MongoDB reads are unverified.

## Limitations and next work

FR-07 is **blocked for release**: the repository has no curated approved POI seed, and the live approved-place count could not be checked after the configured MongoDB DNS failure. At least ten distinct places, including Chera Dwip, need source, position and business review. Source OSM records do not satisfy that requirement. Historic images, report workflows, collector grants and reviewed island emergency facilities remain pending. Review island imagery and individual facilities in the field; test the configured ion token, target mobile devices, screen readers and live database flows before release. No survey-grade accuracy, complete photorealistic coverage or official government integration is claimed.

## Capstone demonstration

1. Open `/#/island-explorer`; frame both islands and show coastline, roads and footpaths. Switch 2D/3D and explain the imagery/terrain fallback.
2. Search and filter the reviewed place list; show its honest empty or approved state, a marker/details source, and the booking limitation.
3. Toggle local building extrusion and explain illustrative height and the absence of approved GLB assets.
4. Open PlasticLoop and historical controls to show privacy thresholds and pending data; open Island SOS and show source/cache times and offline wording.
5. Show the automated test/build record, then name the POI, MongoDB, imagery and field-review release blockers.

## Published snapshot

The visitor map loads versioned local GeoJSON from `src/client/public/geography/`. It does not call Overpass or the OSM map API when visitors open the page. `manifest.json` records layer files, labels, source attribution, extraction date and verification status. Facility files in the table below are editorial source data. Approved listings come only from the reviewed places API; named OSM POIs display separately as unverified mapped places.

The current snapshot was retrieved **25 November 2026** using a single bounded [OpenStreetMap API 0.6 map request](https://wiki.openstreetmap.org/wiki/API_v0.6#Retrieving_map_data_by_bounding_box:_GET_/api/0.6/map): `bbox=92.305,20.568,92.350,20.649` (west, south, east, north). The XML contained 7,605 nodes, 1,371 ways and 4 relations. Published categories are:

| Layer | Features | Initial state | Notes |
| --- | ---: | --- | --- |
| Island coastlines | 2 | On | OSM ways `113139131` (Chera Dwip) and `431866286` (main island); both are closed outer members of island relation `3486072`. |
| Roads | 55 | On | OSM `highway` ways except footpath types. |
| Footpaths | 8 | On | `path`, `footway`, `pedestrian`, `steps`, `track` and related walking ways. No walking-route relation was present in this extract. |
| Buildings | 1,245 | Off | Mapped footprints; density and individual positions have not been field checked. |
| Beaches | 3 | On | OSM mapped beach points/areas. |
| Hotels and resorts | 17 | Off | OSM mapped lodging features; operating status is unverified. |
| Restaurants | 3 | Off | OSM mapped restaurant features; operating status is unverified. |
| Ferry terminal | 1 | On | The island terminal polygon. |
| Attractions | 1 | On | One mapped viewpoint; this is not a complete attraction inventory. |
| Emergency facilities | 3 | Off | One mapped hospital and two pharmacies. Availability and hours are unverified. |

Two ferry nodes were excluded during review: `node/368384602` is on the mainland outside the island bounds, and `node/368385685` lies on the published ferry terminal polygon and duplicates it. Each OSM object appears in at most one layer; a hotel or restaurant building appears in its facility layer, rather than a second time in the buildings layer. The export keeps OSM IDs, a name where supplied, and a short OSM feature type. It does not publish raw contact details or editor metadata.

## Geographic extent and verification

The two OSM coastline ways are **mapped shorelines**, not legal or cadastral boundaries. They are the best available closed island geometry in this extract. Chera Dwip is separated from the main island at high tide, so a single fixed outline cannot represent every tide state. The main OSM way spans about **92.31467–92.33216°E, 20.58604–20.63655°N**; Chera Dwip spans **92.33173–92.33829°E, 20.57588–20.59100°N**. These extents are consistent with the general setting shown in the [Bangladesh Ministry of Environment strategic master plan map](https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-moef/2024/12/c872f439de054c2c871e50825786e0d7.pdf) and the [published shoreline study](https://www.sciencedirect.com/science/article/pii/S2352938523000253), which locates the island within approximately 20°34′–20°38.3′N and 92°18.2′–92°20.8′E. The camera rectangle is padded for viewing and is not a boundary.

Validation checks GeoJSON structure, closed polygon rings, unique OSM IDs, WGS84 `[longitude, latitude]` order and a tight island review area. A coordinate overlay against a temporary [Esri World Imagery](https://doc.arcgis.com/en/data-appliance/latest/imagery-elevation/world-imagery.htm) view showed the two OSM coastline shapes following the visible main island and Chera Dwip at island scale. Most road and footpath lines remain on visible land; a few coastal lines meet shore or pier areas. This is a coarse alignment check, not a measured error assessment; imagery date and individual feature accuracy were not established. Building footprints and facilities have **not** been individually checked against imagery or in the field. The temporary imagery and overlay are not part of the published dataset. The map reports these limits and does not imply that absent features do not exist. It is not a navigation or emergency dispatch map.

## Refresh from OSM API

Use this method for a small, occasional editorial refresh. Respect OSM API limits; do not schedule repeated full extracts. Review the [API bounding-box behavior](https://wiki.openstreetmap.org/wiki/API_v0.6#Retrieving_map_data_by_bounding_box:_GET_/api/0.6/map): ways that touch the box can include nodes outside it. Do not publish those unrelated nodes.

1. Download `https://www.openstreetmap.org/api/0.6/map?bbox=92.305,20.568,92.350,20.649` to a temporary `island.osm.xml` file. On Windows PowerShell: `Invoke-WebRequest -Uri 'https://www.openstreetmap.org/api/0.6/map?bbox=92.305%2C20.568%2C92.350%2C20.649' -OutFile island.osm.xml`.
2. Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-island-geography.ps1 -InputPath island.osm.xml -OutputDir geography-candidates` from the repository root. The script separates OSM nodes and ways by category and creates candidate GeoJSON files.
3. Compare the candidates with the current published files and current imagery. Check both coastline ways, new or removed roads, buildings and POIs. Check the explicit exclusions and naming in `scripts/review-island-geography.mjs`; update them if the source changed. Do not publish features with missing coordinates, implausible positions, unconfirmed duplicate facilities or unrelated mainland locations.
4. Run `node scripts/review-island-geography.mjs geography-candidates src/client/public/geography`. Update the retrieval date, query details and verification text in `src/client/public/geography/manifest.json` and this document. If a layer is missing, publish an empty `FeatureCollection` and describe the gap; never invent features.
5. Run `node --test tests/geography.test.js`, then `npm.cmd test` and `npm.cmd run build`. Check the island map with the actual production imagery source before treating the update as fully imagery verified. Keep the temporary raw extract and candidates out of the published site.

## Manual Overpass Turbo export

If the OSM API download is unavailable, use the prepared [Overpass QL query](geography-queries/island-features.overpassql). Its clauses separately request coastlines and island relation, roads and walking routes, buildings, beaches, lodging, restaurants, ferry terminals, attractions and emergency facilities. [Overpass QL bounding boxes](https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL#Global_bounding_box_(bbox)) use **south, west, north, east** order; this differs from the OSM API URL above.

1. Open [overpass-turbo.eu](https://overpass-turbo.eu/). Copy the entire contents of `docs/geography-queries/island-features.overpassql` into the editor and select **Run**. Let the map finish loading. If the public service is busy, retry later; do not loop automated requests.
2. Select **Export → Data → as GeoJSON → Download**. Save the file as `island-overpass.geojson` in the repository root. Overpass Turbo exports `properties["@id"]` for each OSM object; it may also include relation features and editor metadata. [Its GeoJSON format is documented here](https://wiki.openstreetmap.org/wiki/Overpass_turbo/GeoJSON).
3. Run `node scripts/prepare-overpass-geojson.mjs island-overpass.geojson geography-candidates`. This splits tagged nodes and ways into the same ten candidate files, drops tainted or unsupported geometries, and strips editor/contact metadata. The island relation is queried for review but its outer coastline ways supply the two published polygons; do not publish the relation polygon a second time. Walking-route relations may be visible in Turbo but are not published unless their geometry and relation to the existing footpaths are reviewed.
4. Continue at steps 3–5 under **Refresh from OSM API**. Check that both coastline ways are present; a partial Turbo export must not replace the existing snapshot.

## Island-wide named POI extract

`src/client/public/geography/pois.geojson` is an offline OSM source dataset, separate from approved public place markers. On 2026-12-01, `node scripts/refresh-island-pois.mjs` queried the public Overpass mirror with named node, way and relation selectors. It retained POIs whose label points fall within the two reviewed coastline polygons. Polygon labels are interior points; lines use a point along the line. Records include OSM type/ID, names, normalized category, point coordinates, available address/contact/hours, source and retrieval date. A Latin or Bengali `name` is copied into its matching language field when no explicit language tag exists; no translation is inferred.

Refresh from the repository root with `node scripts/refresh-island-pois.mjs`; set `OVERPASS_URL` to a working public Overpass interpreter if the default endpoint is unavailable. An archived Overpass JSON response can be reproduced with `node scripts/refresh-island-pois.mjs --input path/to/response.json`. The script does not replace the dataset on failed or empty responses. Review changed names, positions, and duplicates before using this source in public markers. No visitor request calls Overpass.

The 2026-12-01 extract has **36** POIs: tourism 14, amenity 7, building 5, leisure 4, natural 4, place 2; shop, historic, office and transport have 0 named retained records. Of 51 Overpass candidates, 11 lacked a supported tag or usable name/point, 2 fell outside the coastlines, and 2 same-name overlaps were removed. Missing fields among retained POIs: Bengali name 23, address 33, website 33, phone 30, opening hours 35. These are OSM coverage gaps, not evidence that places or services do not exist. Individual records remain unverified.

The Explorer loads this extract once as a local file and shows category icons, map labels, search results and Bengali/English label controls. The two island labels appear at overview distance; beaches, viewpoints, the lighthouse and village appear at middle distance; smaller places gain labels within roughly 4.5 km. Nearby markers cluster, and selecting a place keeps its label visible while the camera focuses. Billboard and label positions clamp to terrain and 3D Tiles; the optional photorealistic tileset enables collision for clamping. An approved API place suppresses a duplicate OSM marker when its OSM ID or nearby name matches. OSM details remain explicitly unverified and offer no booking action. Automated tests check label distance conditions at 40 km, 12 km and 2 km. Headless Chrome/Edge did not reach a renderable Explorer page in this environment, so screenshot visibility at those zoom levels remains unverified.

Selecting a map marker or sidebar result opens the same responsive detail card without resetting the viewer or filters. It shows the recorded names, category, coordinates, source and verification status, then only available description, reviewed images, address, phone, opening hours and website. Images appear only on approved API records with source credit; OSM POIs have no approved image or description in this extract. Copy coordinates uses latitude, longitude order; Focus on map repeats the camera flight. Approved linked businesses open their existing DweepOne details route in a separate tab so the map view remains intact. Booking links require an approved place with an explicitly supported reservation URL; the current public place API publishes no reservations. HTTP-only OSM website values display as plain text rather than an unsafe link.

The approved layer now reads `GET /api/pois`, backed by the existing MongoDB `places` collection and business approval checks. The vendor **Map location** and admin **Island POIs** workspaces use the same review flow. The offline OSM extract remains visible as unverified source data until individual records are reviewed; an approved matching record suppresses its offline duplicate. See [place workflows and import instructions](island-places-backend.md).

## Licensing and usage

The local extract is derived from [OpenStreetMap data under ODbL 1.0](https://www.openstreetmap.org/copyright). Keep **© OpenStreetMap contributors** and an ODbL link visible with the map and with any redistributed dataset; follow the [OSMF attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines). Preserve source IDs and extraction dates so updates can be traced. The application loads local GeoJSON on visitor page load, and public Overpass services are used only for manual editorial exports. The separate OSM raster fallback must follow the [OSMF tile usage policy](https://operations.osmfoundation.org/policies/tiles/), including visible attribution, ordinary browser caching and no bulk prefetching. Use a licensed production imagery provider if that policy cannot be met.
