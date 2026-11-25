# Accounts and business ownership

Run `npm run dev` in the repository root to serve the React app and Node API together with Node 24. Use a development MongoDB URI and database name in the server environment (`MONGODB_URI` and `MONGODB_DATABASE`). Use MongoDB Atlas or a local replica set for transactions. Configure the server-side Cloudinary variables in `.env.local` for photo uploads.

The customer site lives in `src/client/`, the vendor panel in `src/vendor/`, and the administrative panel in `src/super-admin/`. The root build packages their independent frontends together. They share the API at the repository root.

Open **My account** in the island navigation, or open `/#/login`, `/#/register`, or `/vendor/register` on the combined site. After registration, sign in with the new credentials. Customers land at `/#/account`, vendors at `/vendor/dashboard`, and individually provisioned administrators at `/admin/dashboard`. Vendors can select a business, submit or correct its application and attach a cover photo. Approved businesses can manage inventory, date overrides, photos and reservations. Hotel stays count each night before checkout. Restaurant reservations count seats per date and time slot. Vendors can record direct bookings and cancel confirmed reservations.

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
