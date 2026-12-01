# DweepOne

DweepOne is a Saint Martin's Island visitor, vendor and admin prototype. The visitor's [Island Explorer](docs/island-explorer.md) covers Saint Martin's Island and Chera Dwip with a Cesium map, reviewed-place list, local OSM geography and privacy-gated environmental/SOS views. The map is not a navigation or emergency dispatch service.

## Run locally

Use Node 24. Run `npm install`, copy `.env.example` to `.env.local`, set `MONGODB_URI` and `MONGODB_DATABASE` for live APIs, and run `npm run dev`. `VITE_CESIUM_ION_TOKEN` is optional; without it, the map uses OSM/bundled imagery and ellipsoid terrain. Restrict any browser-visible ion token to the app origins and required assets. The public map context works without MongoDB, while reviewed places and waste data need it.

Run `npm test` and `npm run build`; then run `npm run test:routing` against the built panels. There is no configured lint command. Deployment uses the root Vite/Vercel configuration and server-side environment variables from `.env.example`.

## Project status

See the [work tracker](docs/work-tracker.md), [SRS](docs/SRS.md) and [Phase 9 test record](docs/island-explorer-testing.md). Explorer infrastructure is implemented, but the ten approved POIs required by FR-07 are not demonstrated. Customer booking, PlasticLoop report workflows, reviewed historical images and verified island SOS facilities remain pending. Do not treat unverified OSM records as approved locations.
