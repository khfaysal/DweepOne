# Run and deploy the three panels

The repository contains three React/Vite apps. The root build packages each app with its own HTML and assets. All three call the shared handlers in `src/server/routes/` through the thin Vercel entry points in the root `api/` directory.

| Panel | Entry URL | Other entry points |
| --- | --- | --- |
| Client | `/` | Visitor links such as `/#/service/stay` and `/#waste-report`; client sign-in `/#/login`, registration `/#/register` and bookings `/#/account` |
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

## Client sign-in and missing contact controls

The dashboard’s top-right Sign in link opens the existing client account form; after sign-in it becomes My account. A Gmail address can be used to register with a site password. The client sign-in and registration forms also support Continue with Google after the OAuth client ID is configured below. Email/password users should use a separate site password, not their Google password. Signing in permits booking requests and access to My bookings.

Contact & book is rendered for every approved vendor post in Stay, Food & Drinks, Rides and Sea Experiences, even while signed out. It is not part of the separate static public contact directory. If the post exists but this control does not appear, compare the served client bundle and deployment Git revision with the local build; login and MongoDB configuration do not conditionally hide this control.

The booking feature is present in commit `85fa978` on `dev`. Check that the production domain points to a successful deployment containing that commit (or a descendant), with repository-root build settings above. A `dev` preview deployment does not automatically replace production when production tracks another branch. Redeploying an older revision also retains its older UI. If entire listings are missing instead, inspect the businesses API and the production database/approved listing statuses. A hard reload or private window can distinguish an old open browser tab from the currently served build. On 2026-12-06, a read-only check of `https://dweep-one.vercel.app/` found the served asset `/assets/index-_emxK9VU.js` lacked Contact & book, service-requests and My bookings, while `/api/businesses?view=stays` returned three approved stays without contact fields. Both the deployed client and API therefore lacked the new feature; this was not a login requirement or empty-listing issue. The Vercel project’s selected branch/commit and promotion history are not accessible from that public check.

## Activate Continue with Google

1. In [Google Auth Platform](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), create a **Web application** OAuth client and configure the app’s branding/consent settings. Use the default identity scopes; no Gmail inbox access is requested.
2. Add authorized JavaScript origins `https://dweep-one.vercel.app`, `http://localhost`, and `http://localhost:5173`. Add any other exact client origins you intend to use; preview domains are not covered automatically. The JavaScript popup flow does not use an application redirect URI or client secret.
3. Set `GOOGLE_CLIENT_ID=<public-id>.apps.googleusercontent.com` in root `.env.local` and the intended Vercel environment. Restart local development or redeploy after configuring Vercel. The browser reads this public ID from `/api/auth?view=google`; no duplicate VITE variable is needed.
4. If the Google app remains in testing mode, add the intended test users in Google’s audience settings. Complete the provider’s production setup before opening it to other visitors.
5. Deploy a revision containing both the booking and Google changes to the production domain, using the repository-root build. Confirm that its source includes `85fa978` and the subsequent Google-login commit. Keep using `dev` for edits; commits, pushes and deployment promotion remain manual.

New Google identities create customer accounts only. The official `google-auth-library` verifies signatures, issuer, audience and expiry; the server also checks verified email and a one-use, browser-bound nonce. Google subjects map to existing account IDs via `googleIdentities`. Existing password accounts are never silently linked by email: sign in normally, then connect the matching Google account from My account. Vendor/admin identities are not converted into clients. Existing panel-specific HttpOnly sessions, suspension checks and booking ownership rules apply.

`googleLoginChallenges` holds hashed challenges for ten minutes with a TTL index; requests also check expiry explicitly and atomically consume each challenge. Google verification tests use locally generated signed fixtures and a disposable database, not real Google credentials. Complete a real popup sign-in and mobile header review after the OAuth client ID is supplied. Without this ID, the page states that Google sign-in is unavailable and keeps email/password login usable.
