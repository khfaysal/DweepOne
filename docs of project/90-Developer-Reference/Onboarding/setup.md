# Local setup

Use Node 24 as specified by the project documentation. From the repository root, run `npm ci`, copy `.env.example` to `.env.local` if no local environment file exists, and configure development services following [accounts](../../../docs/accounts.md) and [panel setup](../../../docs/panels.md). Never overwrite an existing environment file or commit credentials.

| Command | Purpose |
| --- | --- |
| `npm run dev:client` | Client, local port 5173 |
| `npm run dev:vendor` | Vendor, local port 5174 |
| `npm run dev:admin` | Admin, local port 5175 |
| `npm test` | Existing automated suite |
| `npm run build` | Build all three panels |
| `npm run test:routing` | Check built panel routing after the build |

Run each development server in its own VS Code terminal. Database, media and identity integrations require their documented configuration. Do not treat a successful build as a successful live integration test. [Architecture](../../02-Database-and-API/Architecture/application-structure.md) explains local versus deployed routing.

[Onboarding index](README.md)
