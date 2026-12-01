# Phase 5: buildings and landmark models

The Island Explorer now has a **3D buildings & landmarks** section inside Geographic layers. Local footprints load by default. Selecting Off destroys their data source (or the streamed tileset); it does not merely hide it. Buildings disappear in 2D. The source selector can switch to Cesium OSM Buildings when a restricted ion token is configured. Available landmark models have a separate load/unload control.

## Coverage decision, 26 November 2026

The repeatable check is `node --env-file-if-exists=.env.local scripts/check-building-coverage.mjs`. Its committed result is [building-coverage.json](building-coverage.json). This environment has **no configured Cesium ion token**, so live building coverage could not be tested. Coverage is **unverified**, not proven absent or sufficient. Endpoint access alone is not a coverage test. The default is the local fallback until an editor completes the visual review below.

The existing 25 November extract contains **1,245 unique polygon footprints**, all inside the island review bounds. Phase 5 rechecks polygon structure, ring closure, OSM identities and duplicate geometry, including reversed/rotated rings. These are reviewed for structural suitability, not individually verified against imagery or surveyed. Building heights and floor counts were not retained in that snapshot: all 1,245 currently use an explicitly illustrative **3 m** extrusion. This does not assert that buildings are one storey high. Polygon facilities classified into other geographic layers remain facilities; the loader does not assume that a resort parcel or ferry terminal area is a building.

To finish the live Cesium review:

1. Configure `VITE_CESIUM_ION_TOKEN` with `assets:read`, asset **96188** (OSM Buildings), **1** (terrain) and **2** (imagery), restricted to approved app origins. Never commit the token. Run the check command. Origin-restricted tokens may fail the Node endpoint check but work from the approved browser origin.
2. Start the app, open `/#/island-explorer`, tilt the camera and select Cesium OSM Buildings. Inspect the north village/terminal, west village, central island, southern island and Chera Dwip at close zoom after tiles settle. Compare each with the local footprints and appropriately licensed current imagery; save dated screenshots and identify gaps by OSM ID. A loaded global tileset is not proof of Saint Martin coverage.
3. Check height plausibility, alignment with World Terrain and the terminal/facility areas. Classify coverage as sufficient only when all review areas have no unexplained significant omissions relative to the reviewed snapshot; record the comparison counts, imagery date and known gaps. Have a geography reviewer sign the assessment. This is a display acceptance criterion, not evidence of survey accuracy.
4. Update the evidence report and UI status when review is complete. Until then, keep local footprints as the default. Access/tile failures automatically revert to local footprints. A visually sparse but technically successful stream requires manually choosing the fallback; the software does not equate a successful request with sufficient coverage.

## Height and terrain policy

`client/src/explorer/buildingConfig.js` controls distance limits, estimation constants, palette, feature cap and tileset budget. Height precedence is:

1. `properties.heightReview`: `{ "status": "verified", "metres": 8.2, "method": "survey", "source": "reference/document", "reviewedBy": "reviewer", "reviewedAt": "2026-11-26" }`. Only a complete review uses the verified color. Only method `survey` gets the surveyed-height label. Verification of height does not verify the footprint.
2. OSM `height`, accepting positive metres or explicit `ft`/`'`. Label: **OSM tagged height · unverified**. An OSM tag alone is never described as surveyed.
3. OSM `building:levels` × configurable **3 m per level**. Label identifies the levels and conversion as an estimate.
4. Explicitly illustrative **3 m assumed; floors unknown**. Malformed or implausible values fall back; they are not silently promoted to measured heights.

The OSM/Overpass importers now retain `height`, `building:levels`, `source:height`, `min_height`, `building:min_level`, `roof:height` and `building` for future editorial refreshes. Min-height/roof tags are retained as evidence but not modeled in this basic solid-block representation; roofs are flat. Do not infer survey status from these tags. Keep reviewed measurements in the published properties when refreshing the source, after comparing changes.

Brown geometry denotes estimates; gray denotes unverified tagged heights; teal denotes verified heights. Click a local building for the height basis and OSM ID. A persistent legend explains that the current snapshot has no verified heights. Cesium Buildings uses the estimate palette and carries an unverified-geometry notice because upstream heights may be inferred.

Footprint bases and roofs both use Cesium's `RELATIVE_TO_GROUND` offset, preserving height when terrain loads, changes or falls back to the ellipsoid. In Cesium 1.147 the polygon updater applies an offset to both faces with this enum; using `RELATIVE_TO_TERRAIN` on the extruded face offsets only one face. Streamed tiles never coexist with these extrusions, so there are no building tiles for the ground reference to snap onto. Each structure has a level base referenced to local terrain at its representative position, not a surveyed foundation following every vertex. Sloping terrain and coarse elevation can still cause edge intersections. Ellipsoid fallback has no measured elevation and is identified in the map badge. Custom models use terrain-only relative placement unless explicitly configured with ellipsoid altitude.

## Source ownership, performance and lifecycle

- Cesium OSM Buildings and local building polygons are mutually exclusive. The former flat Buildings layer is removed from the geographic renderer. Cesium comparison mode unloads custom models; enabling models returns to local footprints.
- Only successfully rendered approved models suppress local structures. `replacesOsmIds` plus conservative `exclusionBounds` hide overlapping footprints/facility polygons even when source IDs differ. The bounding rectangle must cover the model after rotation and scaling. Coastlines and roads are not suppressed. Overlapping approved-model replacement regions are rejected. Missing/failed models leave original geometry intact. Unloading models or moving beyond their distance range restores the originals.
- Local polygons retain interior holes; canonical geometry deduplication handles winding/start-vertex changes. No live OSM query occurs on visitor load. Data is validated and capped at 2,500 features; larger inventories need editorial splitting/tiling, not silent truncation.
- Buildings render within **7 km**, set in `buildingConfig.js`; model ranges are individually configurable. Models are loaded sequentially and only after the user enables them. Flat colors, opaque building materials, no outlines or shadows, static polygons and request-render mode reduce cost. Cesium uses screen-space error 24, 48 MiB cache plus 24 MiB overflow allowance; actual total GPU/browser memory can exceed the tile cache budget.
- Toggle and unmount paths abort local fetches, discard stale async results, destroy model/tileset resources, remove data sources and unregister listeners. Model readiness is checked before source replacement; a missing or invalid GLB does not remove a building.

No target-device frame-rate claim is made without measurement. Check low-end/mobile hardware after adding production models; reduce triangle/texture budgets and viewing distance if interaction stalls.

## Adding Blender models without editing the map

The public manifest is **`client/public/models/landmarks.json`**. Disabled slots exist for ferry terminals, approved resorts and tourist information facilities. No verified landmark assets or location approvals were supplied. The only enabled development entry is a magenta abstract box, labeled **DEVELOPMENT PLACEHOLDER — Not a real landmark**. The loader filters it out whenever `import.meta.env.DEV` is false, including production preview. It does not represent an actual facility and has no replacement bounds. There are no fake realistic landmark models.

1. **Obtain permission and references.** Use a model you created from permitted drawings, surveyed dimensions and photographs, or obtain an asset licensed for web redistribution, modifications and texture use. Record author, license, source and required attribution. Obtain team approval for the actual facility and model likeness, especially resorts. A model on a download site is not automatically permitted. Keep permission/reference documents with the team's asset records; never add confidential reference files to `public/`.
2. **Prepare in Blender.** Use metric units, model at real dimensions, put the origin at the ground-level placement anchor, remove hidden/internal geometry and unnecessary modifiers, and apply object rotation and scale (`Ctrl+A`). Use simple Principled BSDF materials; start below 30,000 triangles and with at most a few 1024px textures per landmark. These are team starting budgets, not engine limits. Confirm the model's front direction against a known reference.
3. **Export GLB.** Select the approved objects and choose **File → Export → glTF 2.0**, format **glTF Binary (.glb)**, Selected Objects and the standard +Y Up export convention. Export materials/textures, omit animation/cameras/lights unless needed. GLB bundles binary geometry and textures. Re-import into a fresh Blender file to check scale, materials and origin. See the [Blender glTF 2.0 manual](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html). Cesium loads [GLB/glTF models](https://cesium.com/learn/cesiumjs/ref-doc/Model.html); avoid extensions that are not supported by the installed Cesium version.
4. **Add the asset.** Put it at `client/public/models/<landmark>/<landmark>.glb`. For `.gltf`, also copy every referenced buffer and texture with the same relative paths. Keep licenses alongside the asset. A missing asset is reported and skipped; never enable a model entry before the file is ready.
5. **Configure and review.** Replace a disabled slot with an entry like the schema example below, using actual approved coordinates and references. Do not copy the zero coordinates: they deliberately fail validation. The reusable loader consumes the manifest; no map component changes are needed. In development, enable Available landmark models and check against imagery and surveyed anchors. Production builds reject unapproved entries and never show development placeholders.

```json
{
  "id": "reviewed-terminal",
  "category": "ferry-terminal",
  "name": "Approved facility name",
  "enabled": true,
  "visible": true,
  "uri": "models/reviewed-terminal/reviewed-terminal.glb",
  "longitude": 0,
  "latitude": 0,
  "altitude": 0,
  "altitudeReference": "terrain",
  "scale": 1,
  "heading": 0,
  "pitch": 0,
  "roll": 0,
  "near": 0,
  "far": 5000,
  "exclusionBounds": { "west": 0, "south": 0, "east": 0, "north": 0 },
  "replacesOsmIds": [],
  "review": {
    "status": "approved",
    "reference": "Approved survey/drawing/photo record",
    "reviewedBy": "Reviewer name",
    "reviewedAt": "YYYY-MM-DD"
  },
  "license": { "name": "Actual redistribution license", "source": "Permission/source record" }
}
```

Coordinates are WGS84 **longitude then latitude**, decimal degrees, within Saint Martin's review area. `altitudeReference: "terrain"` means altitude is metres above the terrain; zero places the ground anchor on the surface. `"ellipsoid"` means metres above the WGS84 ellipsoid, **not mean sea level**; convert surveyed vertical datums before using it. Do not use guessed altitude as a surveyed elevation.

Heading, pitch and roll are degrees converted to Cesium's local east/north/up frame. Heading rotates about local up using Cesium's heading convention; the model's authored front axis determines which direction its front faces. Start at 0, use 90-degree steps to find the axis, then refine against the reference. Keep pitch/roll zero for upright buildings. `scale: 1` preserves exported units; `2` doubles all dimensions and `0.5` halves them. Fix unit errors in Blender where possible. After any rotation/scale/position adjustment, update exclusion bounds to cover the full rotated model and verify that adjacent buildings are not unintentionally hidden. `visible: false` or `enabled: false` prevents loading; near/far values control displayed camera distance.

## Validation

Run `node --test tests/buildings.test.js`, `npm.cmd test`, and `npm.cmd run build` (use `npm` on non-Windows shells). Tests cover height provenance, footprint duplicates, configuration approval, production placeholder exclusion, terrain reference/distance settings, cancellation, fallback, model placement and replacement/unload behavior. Runtime rendering and performance must also be checked in a WebGL browser, particularly with real ion assets, World Terrain and any new Blender file. No server/database changes or deployment are part of Phase 5.

Implementation checks on 26 November 2026: the production build succeeds for client, vendor and admin panels. A headless Edge WebGL smoke test loaded the 1,245 polygons, rendered a temporary synthetic GLB, unloaded/reloaded sources and destroyed them without render errors. A production-preview browser check exercised the actual UI source selector and confirmed zero landmark models, excluding the development placeholder. The temporary fixture was removed before the final build. The token-free browser used the bundled imagery/ellipsoid fallback; live Cesium coverage and World Terrain were not validated. The existing large Cesium chunk warning remains; Cesium is loaded separately from the main application. Database integration tests are skipped by the existing test configuration.
