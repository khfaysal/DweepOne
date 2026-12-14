# Account and administration API

Source: [auth handler](../../../src/server/routes/auth.js), [Google flow](../../../src/server/google-auth.js), [admin handler](../../../src/server/routes/admin.js). Protected browser calls carry the appropriate cookie and `X-Dweep-Panel` (`client`, `vendor`, `super-admin`). The legacy absent-panel behavior is supported by the auth helper; consumers should use the panel explicitly.

| Request | Input / purpose | Success |
| --- | --- | --- |
| GET `/api/auth` | Read current panel session | 200 `{user}`; unauthenticated user can be null |
| POST auth `register` | name, email, password, role customer/vendor | 201 `{user}`; no automatic login |
| POST auth `login` | email, password | 200 `{user}` plus session cookie |
| POST auth `logout` | action | 204 and session revocation |
| GET auth `?view=profile` | Customer session | 200 `{profile:{photo}}` |
| POST auth `profilePhoto` | Customer; canonical base64 `data` | 200 `{profile:{photo}}` |
| GET auth `?view=google` | Client configuration | Google availability/client configuration response |
| POST auth `google-challenge`, `google`, `google-link` | Challenge intent / credential flow | Action-specific response defined by Google handler; no server client secret exchange |
| GET `/api/admin?view=...` | Authorized admin view | Overview, directory page, profile or selected inventory |
| POST admin review action | id, revision; reason/change fields where required | 200 `{saved:true}` |
| POST admin `teammate` | name/email/password and reviewer/support/collector access | 200 saved; owner only |
| POST admin `disable` / `enable` | target id | 200 saved; owner only; epoch invalidates sessions |
| POST admin `profile` / `profilePhoto` | Own permitted profile fields or image data | 200 `{profile}` |

Admin grants: owner has overview/businesses/accounts/reservations/activity/team; reviewer overview/businesses/activity; support overview/accounts/reservations; collector overview. `providers` and `business-inventory` use the businesses grant. The separate waste, geography and content handlers enforce their own access rules. The reservations directory reads operational `bookings`, not all client/table requests.

Review actions are `approve`, `reject`, `correct`, `suspend`, `reactivate`. Rejection/correction/suspension require a reason; correction also requires change area and suggestion. Stale revision or invalid state returns 409. Team creation cannot create another owner through this action. Disable/enable cannot target protected owner records.

Illustrative request shape only; credentials below are placeholders, not a runnable account:

```json
{"action":"login","email":"visitor@example.invalid","password":"<user supplied password>"}
```

Passwords and tokens are never returned in public user projections. Account validation failures return 400, missing/invalid authentication 401, denied role/access 403, conflicts 409 and throttling 429. The shared wrapper converts unknown failures to 503. Google live verification and database integration are NOT RUN; [F-02](../../03-Feature-Guides/02-accounts-and-sessions.md) and [F-03](../../03-Feature-Guides/03-google-sign-in.md) link exact cases.
