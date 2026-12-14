# Technology stack and source-based rationale

The following explains architectural fit observed in the code, not undocumented original author intent. Version ranges are declarations in [package.json](../../package.json); the lockfile resolves installs. Several frontend dependencies use `latest`, so a future install must not be assumed identical to this audit.

| Technology | Use in this repository | Fit and tradeoff |
| --- | --- | --- |
| React and React DOM | Three entry applications and shared components | Reuses account/workspace UI; local state requires explicit synchronization |
| Vite and React plugin | Development servers and production panel builds | Same source can run at local ports and built paths; route adapter needs testing |
| JavaScript / Node.js ES modules | Domain validation and HTTP handlers | Shared language across frontend/backend; runtime validation remains essential |
| MongoDB driver `^6.22.0` | Collections, indexes, sessions and transactions | Flexible embedded profiles/history; relationships are enforced in code, not foreign keys |
| Cesium `^1.147.0` | Globe, terrain, building and island data layers | Rich 3D interaction; provider configuration, loading cost and data provenance matter |
| Cloudinary SDK `^2.11.0` | Media uploads and CDN URLs | Separates media bytes from DB metadata; database and CDN are not one atomic transaction |
| google-auth-library `^11.3.4` | Verify Google ID tokens | Server checks identity claims; deployment credentials and browser origins still need live verification |
| Node test runner | Unit, route/mock, fixture and opt-in integration checks | No additional testing framework dependency; passing mocks do not prove network integration |
| Vercel-compatible API functions | Deployment entry points and rewrites | Multiplexes logical routes into 12 entry files in this snapshot |

There is no Express server, Mongoose model layer, Redux store or general frontend router dependency in the inspected package. Browser hash state and React state choose views; a local adapter invokes the same Node handlers used by API entry files.

See [application structure](../02-Database-and-API/Architecture/application-structure.md), [deployment diagram](../05-Diagrams/D15-build-and-deployment-architecture.md) and the [recorded build](../99-Testing-and-Evidence/Planning-Archive/evidence/production-build.txt). The build passed; provider availability and page performance were not measured by that build.
