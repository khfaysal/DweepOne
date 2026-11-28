# Island Explorer geographic data

Phase 8 adds [environment and SOS map boundaries](environment-sos-integration.md). Waste markers require approved generalized report groups, historical comparison waits for three reviewed images, and the SOS route caches source-checked contacts. No unverified OSM emergency facility is promoted as verified guidance.

Phase 7 uses the [reviewed places backend](island-places-backend.md) for public markers. The 28 unverified OSM facilities in this geographic snapshot are not automatically published as approved POIs.

Phase 6 adds [location discovery and clustered map markers](location-explorer.md) from this snapshot. All current place records are marked as unverified development data; empty categories do not imply that those services are absent from the island.

Phase 5 adds [3D building extrusion, coverage assessment and reusable landmark models](buildings-and-landmarks.md). The Buildings entry described below is now owned by the 3D layer controller, defaults to local footprint extrusion, and is not drawn again as a flat layer. Current heights are explicitly illustrative; individual buildings remain unverified.

## Published snapshot

The visitor map loads versioned local GeoJSON from `client/public/geography/`. It does not call Overpass or the OSM map API when visitors open the page. `manifest.json` controls layer files, labels, initial visibility, colors, source attribution, extraction date and verification status. Changing a dataset or adding a manifest layer does not require changes to Cesium rendering code.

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
4. Run `node scripts/review-island-geography.mjs geography-candidates client/public/geography`. Update the retrieval date, query details and verification text in `client/public/geography/manifest.json` and this document. If a layer is missing, publish an empty `FeatureCollection` and describe the gap; never invent features.
5. Run `node --test tests/geography.test.js`, then `npm.cmd test` and `npm.cmd run build`. Check the island map with the actual production imagery source before treating the update as fully imagery verified. Keep the temporary raw extract and candidates out of the published site.

## Manual Overpass Turbo export

If the OSM API download is unavailable, use the prepared [Overpass QL query](geography-queries/island-features.overpassql). Its clauses separately request coastlines and island relation, roads and walking routes, buildings, beaches, lodging, restaurants, ferry terminals, attractions and emergency facilities. [Overpass QL bounding boxes](https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL#Global_bounding_box_(bbox)) use **south, west, north, east** order; this differs from the OSM API URL above.

1. Open [overpass-turbo.eu](https://overpass-turbo.eu/). Copy the entire contents of `docs/geography-queries/island-features.overpassql` into the editor and select **Run**. Let the map finish loading. If the public service is busy, retry later; do not loop automated requests.
2. Select **Export → Data → as GeoJSON → Download**. Save the file as `island-overpass.geojson` in the repository root. Overpass Turbo exports `properties["@id"]` for each OSM object; it may also include relation features and editor metadata. [Its GeoJSON format is documented here](https://wiki.openstreetmap.org/wiki/Overpass_turbo/GeoJSON).
3. Run `node scripts/prepare-overpass-geojson.mjs island-overpass.geojson geography-candidates`. This splits tagged nodes and ways into the same ten candidate files, drops tainted or unsupported geometries, and strips editor/contact metadata. The island relation is queried for review but its outer coastline ways supply the two published polygons; do not publish the relation polygon a second time. Walking-route relations may be visible in Turbo but are not published unless their geometry and relation to the existing footpaths are reviewed.
4. Continue at steps 3–5 under **Refresh from OSM API**. Check that both coastline ways are present; a partial Turbo export must not replace the existing snapshot.

## Licensing and usage

The local extract is derived from [OpenStreetMap data under ODbL 1.0](https://www.openstreetmap.org/copyright). Keep **© OpenStreetMap contributors** and an ODbL link visible with the map and with any redistributed dataset; follow the [OSMF attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines). Preserve source IDs and extraction dates so updates can be traced. The application loads local GeoJSON on visitor page load, and public Overpass services are used only for manual editorial exports. The separate OSM raster fallback must follow the [OSMF tile usage policy](https://operations.osmfoundation.org/policies/tiles/), including visible attribution, ordinary browser caching and no bulk prefetching. Use a licensed production imagery provider if that policy cannot be met.
