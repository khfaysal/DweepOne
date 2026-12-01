# Phase 9: Island Explorer optimization and testing

Checked locally on 28 November 2026. Results below distinguish automated checks from runtime checks that were not available in this session.

## Confirmed fixes

- Geography loading now removes a data source if route exit or cancellation happens while Cesium is adding it. A focused test holds the add promise open, cancels the route, and confirms removal without a render request.
- A pending 2D/3D morph listener is removed on viewer cleanup. Camera heading is rounded to whole degrees before setting React state, avoiding subdegree rerenders of the controls.
- The places list now enters its existing retry state after a 15 second request timeout. The request is aborted and the map/list boundary remains independent.

## Existing behavior reviewed

- `main.jsx` lazy loads the explorer route; `CesiumViewer.jsx` imports Cesium on route entry. The viewer initialization effect depends only on retry count, and cleanup destroys the viewer, aborts geography work, disconnects resize observation, and removes Cesium and document listeners. Tile and camera activity uses continuous rendering temporarily, then returns to request-render mode after tiles settle.
- Marker images are cached by category and selection state. Filtering updates the existing data sources and clusters; list search remains available when map startup or the places API fails. GeoJSON validates positions and feature IDs. Buildings cap at 2,500 features and display within 7 km; the current source has 1,245 footprints. OSM 3D tiles use a 48 MiB cache budget and are disabled without an ion token. Landmark models load sequentially; there are no approved production GLB assets or textures to measure or optimize.
- Missing ion access uses OSM imagery, then the bundled overview on tile failure; terrain falls back to an ellipsoid. A map startup/render error leaves the place list available. Mobile CSS changes the sidebar to a stacked layout at 700 px, and the map/list controls have keyboard labels and visible focus rules. These are code checks, not device or screen reader results.

## Checks and measurements

| Check | Result |
| --- | --- |
| `npm.cmd test` | 41 passed, 2 skipped; no failures. Covers frame coordinates for Saint Martin and Chera Dwip, malformed geographic data, API failure, filters, marker interaction, building/model cleanup, booking gates, PlasticLoop privacy, SOS offline cache, and role permissions. MongoDB integration cases were skipped. |
| `npm.cmd run test:routing` | 1 passed; built panel routes, assets, and selected API permission boundaries. |
| `npm.cmd run build` | Passed for customer, vendor, and admin panels. Vite warned that the Cesium chunk exceeds 500 kB. |
| `npm.cmd run lint` | Unavailable: this repository has no lint script or installed linter. `git diff --check` passed. |
| Production asset sizes | Cesium JS 4,942,341 bytes (1,357.62 kB gzip); IslandExplorer JS 61,668 bytes (19.96 kB gzip); buildings GeoJSON 342,515 bytes; roads 21,955 bytes; footpaths 4,568 bytes; boundaries 17,777 bytes. Initial `dist/index.html` references only the main JS/CSS assets, not the explorer or Cesium chunk. |

Browser/device measurements for camera controls, 2D/3D transitions, WebGL failure, mobile frame rate, imagery/terrain failure, screen readers, route navigation, and offline reopening were not run in this session. The Phase 8 offline reopen result is recorded separately in `docs/environment-sos-integration.md`. Live approved-place, waste, and business data could not be exercised without the configured MongoDB service and reviewed records. No optimization claim is made for these unmeasured paths.
