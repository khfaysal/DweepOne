# Frontend and state management

The client uses React component state and URL hash selection instead of an installed routing/store library. Account and workspace components are shared across entries; service-specific components own their forms, fetch states and updates. Administrative menus expose allowed sections, while server authorization remains authoritative.

The homepage combines media presentation, service navigation, public travel content and historical photos. Photo history is fetched from the published-history endpoint and rotates at six-second intervals when motion is permitted; focus, hover, document visibility and reduced-motion preferences affect cycling. Poll/focus refresh can update content without requiring a customer login. Photo metadata and CDN URLs arrive from the server; image bytes are delivered by Cloudinary.

Explorer loads heavier Cesium capabilities on demand. Layers and provider configuration determine terrain, imagery, local building fallback and optional external tiles. Static local geography is distinct from reviewed public business-linked places. The [provider diagram](../../05-Diagrams/D16-map-provider-and-data-fallback-flow.md) explains how failure and missing configuration differ from successful provider coverage.

Forms pass JSON to backend routes; response state is not an independent source of truth for authorization or capacity. Revision conflicts require refreshing server state. Pending client requests and tables remain pending until the relevant vendor decision. No global realtime event bus or WebSocket synchronization is claimed.

SOS has validated local caches and optional service-worker behavior. Cache availability depends on prior successful data loading and browser support; offline operation cannot be inferred from a passing build.

Source entry points: [main.jsx](../../../src/client/src/main.jsx), [Account.jsx](../../../src/shared/panels/Account.jsx), [Workspace.jsx](../../../src/shared/panels/Workspace.jsx), [HeroScene.jsx](../../../src/client/src/HeroScene.jsx). Feature chapters contain the exact specialized component paths and tests. See [manual cases](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md) for viewport, keyboard, motion and offline verification still NOT RUN.
