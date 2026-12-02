# Accounts and business ownership

Run `npm run dev` in the repository root to serve the React app and Node API together with Node 24. Use a development MongoDB URI and database name in the server environment (`MONGODB_URI` and `MONGODB_DATABASE`). Use MongoDB Atlas or a local replica set for transactions. Configure the server-side Cloudinary variables in `.env.local` for photo uploads.

The customer site lives in `src/client/`, the vendor panel in `src/vendor/`, and the administrative panel in `src/super-admin/`. The root build packages their independent frontends together. They share the API at the repository root.

The visitor site has no customer account portal. PlasticLoop reports are submitted publicly from the PlasticLoop section. Existing customer account records and API compatibility remain, but visitor sign-in and registration pages are not exposed. Vendors register at `/vendor/register` and land at `/vendor/dashboard`; individually provisioned administrators use `/admin/dashboard`. Vendors can select a business, submit or correct its application and attach a cover photo. Approved businesses can manage inventory, date overrides, photos and reservations. Hotel stays count each night before checkout. Restaurant reservations count seats per date and time slot. Vendors can record direct bookings and cancel confirmed reservations.

The admin review queue supports approval, corrections and rejection. The business directory supports suspension and reactivation. Owners manage customer and vendor accounts and create individual teammates. Reviewers can make business decisions and read audit history. Support teammates can look up accounts and reservations. Account suspension invalidates existing sessions.

## Create an administrator

From a trusted terminal with the intended database selected, run the following and enter the new account’s password at the hidden prompt. The command reads `.env.local` when present. It creates one new account and rejects an email that is already registered.

```sh
npm run admin:create -- "Admin name" admin@example.com
```

## Server contract

| Method | Endpoint | Access and result |
| --- | --- | --- |
| GET | /api/auth | Current public account fields, or a null user |
| POST | /api/auth | JSON action `register`, `login`, or `logout`. Registration accepts name, email, password and a customer or vendor role. Login accepts email and password. |
| GET | /api/admin | Administrative identity or a permitted overview, business, account, booking, team or audit view. |
| POST | /api/admin | Authorized review decisions, account access and teammate creation, with atomic audit entries. |
| GET, POST | /api/vendor | Owner-scoped inventory, price overrides, photos and manual reservations. |
| GET | /api/businesses | Vendor’s own applications. An optional `id` retrieves one owned business. |
| POST | /api/businesses | Vendor creates a pending application with name, category, location, contact and description. |

New vendor and Super Admin passwords must be 8–32 characters. Customer passwords must be 12–128 characters. Passwords use salted scrypt. The server stores session token hashes and checks an absolute seven-day expiry on each session lookup. Cookies use HttpOnly and SameSite=Lax, with Secure and a host-only cookie prefix in production. Sign-out revokes the session. Account request limits use shared, expiring records in MongoDB. Public registrations cannot create administrators. The server assigns business ownership and status.

The collections are `users` (unique normalized email), `sessions` and `authAttempts` (expiry indexes), `businesses`, `inventory`, `bookings` and `adminAuditLogs`. The existing image service and operator credential retain their own access rules.

## Verify locally

From the repository root, run `npm ci` and `npm run db:check` on the computer running the app. The check loads `.env.local` and tests read access using the same MongoDB configuration as the server. A successful check prints “MongoDB connected.” After editing `.env.local`, restart the development server.

Run `npm test` and `npm run build`. For the database-backed integration test, start a local disposable MongoDB replica set and pass its loopback URI. The test creates and removes a randomly named database.

```sh
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test
```

## Vendor setup and pricing

New business applications require a name, category, and short bio. Location and contact details can be completed after approval. Creating new inventory requires an approved business owned by the vendor. Owners can edit business details and existing inventory, upload photos, or delete records while an application is pending, returned, rejected, approved, or suspended. New bookings still require approval.

Restaurant menu items have individual prices, availability, and one or more meal periods: breakfast, lunch, evening, or dinner/night. Existing items without meal periods default to all four periods.

Hotel room types have room quantities, a Sunday–Wednesday nightly rate, and an optional Thursday–Saturday nightly rate. An empty weekend rate uses the weekday rate. Date-specific overrides take priority over weekly rates. Availability checks and new reservations use the rate for each service date; checkout day is excluded. Existing reservations retain their saved totals when prices change. Vendors can update prices after approval without another review.

## Vendor edits, deletion, and review feedback

Business edits and deletion require the current revision so an old form cannot overwrite a newer admin decision. Editing preserves the business status; returned or rejected applications can be explicitly resubmitted into the pending queue. Category changes are blocked after inventory has been created. Owners cannot edit another vendor’s records.

Business and inventory deletion uses soft deletion. Deleted businesses and items disappear from operational lists; bookings and review history remain stored. Current or upcoming confirmed reservations block deletion until resolved. Past reservations do not block deletion. Inventory edits continue to enforce committed room and seating capacity.

Admins can request corrections on pending or approved businesses, specifying the area to change, the issue, and suggested improvements. Vendors see the latest feedback and the review history, edit their business and existing items, and submit changes for approval. During corrections and re-review, new items and new reservations are disabled. Admins can inspect the business inventory from application details.

## Independent panel sign-in

Browser requests send `X-Dweep-Panel` (`client`, `vendor`, or `super-admin`). Each panel uses a separate HttpOnly session cookie, and the server binds each session to that panel and validates its account role. Signing in or out only replaces or revokes that panel’s session. Vendor and admin accounts can remain signed in simultaneously on the same domain. Legacy API clients without the header retain the original session behavior; the panels do not read that legacy cookie, so existing users sign in once per panel after this update.

### Reusable vendor business profile

Vendors can open **Business profile** before registering any business and save a draft or complete their owner, business, contact, category, address, and service overview details. Optional fields cover hours, facilities, policies, website, and trade registration. The authenticated vendor alone can read or update their profile through `GET /api/vendor?view=profile` and `POST /api/vendor` with `action: "profile"`.

New applications prefill the saved business details and allow service-specific changes. The server also supplies saved defaults for omitted application fields. Each new application and resubmission attaches a server-read profile snapshot for super-admin review. Later profile updates do not change existing application snapshots or approved businesses. Older applications without an attached profile are identified in the review UI; resubmission attaches the latest saved profile.

The business profile includes a picture uploader with a local preview (JPEG, PNG, or WebP, up to 3 MiB). `POST /api/vendor` with `action: "profilePhoto"` and base64 `data` validates and uploads the picture to Cloudinary under the signed-in vendor's ID. The saved picture appears in the profile, top-bar avatar, and future application snapshots. Detail edits preserve the picture; arbitrary photo URLs in profile form requests are ignored. Uploads use the existing Cloudinary environment configuration.
