# Application structure

DweepOne has three browser entry applications and a shared backend, not three separate data services. The client serves visitors/customers; vendor and super-admin entries wrap their relevant account/workspace views. [D01](../../05-Diagrams/D01-system-architecture.md) shows the external boundaries and [D02](../../05-Diagrams/D02-frontend-components.md) the browser composition.

| Location | Responsibility |
| --- | --- |
| [src/client/src/main.jsx](../../../src/client/src/main.jsx) | Public homepage and feature/view selection |
| [src/vendor/main.jsx](../../../src/vendor/main.jsx) | Vendor application entry |
| [src/super-admin/main.jsx](../../../src/super-admin/main.jsx) | Administrative application entry |
| [src/shared/panels/Workspace.jsx](../../../src/shared/panels/Workspace.jsx) | Shared panel composition with role-specific operations |
| [src/server](../../../src/server) | Domain helpers, validation, storage and route handlers |
| [api](../../../api) | Deployment entry files; some dispatch several logical routes |
| [scripts/panel-config.js](../../../scripts/panel-config.js) | Panel ports/base paths |
| [scripts/local-api.js](../../../scripts/local-api.js) | Local request adapter to API handlers |
| [vercel.json](../../../vercel.json) | Production output and rewrite rules |
| [tests](../../../tests) | Existing automated checks |

Development uses separate local ports (client 5173, vendor 5174, admin 5175). The build script produces the client root and vendor/admin subdirectories in `dist`. Production panel navigation is therefore a path boundary on one origin; local cross-port behavior is not identical to deployment. Session namespaces are controlled in authentication, not merely by which page is visible.

The deployment has 12 source API entry files serving 19 logical handler modules. This is the repository's current function-budget design, not a claim about every hosting plan. Alias rewrites and local direct routes must stay consistent; the separate routing check covers the configured panels.

No code was moved or refactored for this documentation. [D15](../../05-Diagrams/D15-build-and-deployment-architecture.md) and [route matrix](../API/route-and-authorization-matrix.md) explain how requests reach the same handlers in both environments.
