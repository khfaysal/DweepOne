# Run and deploy the three panels

The repository contains three React/Vite apps. The root build packages each app with its own HTML and assets. All three call the shared handlers in `src/server/routes/` through the thin Vercel entry points in the root `api/` directory.

| Panel | Entry URL | Other entry points |
| --- | --- | --- |
| Client | `/` | Visitor links such as `/#/service/stay` and `/#waste-report`; customer account pages are not exposed |
| Vendor | `/vendor` | `/vendor/dashboard`, `/vendor/register` |
| Super Admin | `/admin` | `/admin/dashboard` |

## Deploy on Vercel

1. Open the project that owns your domain. Verify its Git repository and production branch. Set **Root Directory** to the repository root and use Node.js 24.x.
2. Deploy the revision containing `vercel.json`. It selects Vite, runs `npm run build`, publishes `dist`, and maps the staff entry URLs to their HTML files. The install command can use `npm ci` from the root lockfile.
3. Configure the existing server variables in the appropriate Vercel environments before building. Accounts and sessions need `MONGODB_URI` and `MONGODB_DATABASE`. Use a transaction-capable MongoDB deployment for workspace operations. Image uploads use `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Image-management writes use `IMAGE_ADMIN_TOKEN`. The combined build uses same-origin links and ignores the standalone `VITE_*_URL` settings.
4. Open a Preview deployment and refresh each staff dashboard URL. A signed-out visitor should see that panel’s sign-in form. Check the authorized workspaces with test accounts in the Preview database, then deploy the tested revision to the production branch or promote a deployment built with the intended production settings.

The host-wide session cookie works across all three panels. The server checks the session, role, business ownership and admin permissions on protected API requests. Administrator provisioning is described in [Accounts and business ownership](accounts.md).

On Vercel Hobby, the five public and protected PlasticLoop URLs rewrite to one `api/plasticloop.js` function. The original URLs remain stable and each route keeps its existing method and authorization checks. With the SeaRoute visitor and table reservation endpoints, the project has 12 API functions, at the Hobby deployment limit shown by Vercel for this project.

## Verify locally

From the repository root, run `npm ci`, `npm run build`, `npm run test:routing`, and `npm test`. Set `TEST_MONGO_URI` to a disposable loopback replica set to include the database integration tests. Run `npm run preview` to open the combined build and shared API on one origin. Use development service settings in the root `.env.local` for local sign-ins.

For hot reload, run `npm run dev` inside `src/client`, `src/vendor`, or `src/super-admin`. Their standalone servers use ports 5173, 5174, and 5175. Each panel also retains its individual build command.

From the repository root, you can also use `npm run dev:client`, `npm run dev:vendor`, or `npm run dev:admin`. Install dependencies at the repository root; all panels share the root lockfile and `.env.local`.
