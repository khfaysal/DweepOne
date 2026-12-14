# Route and authorization matrix

These are 19 logical route handlers, not 19 independently deployed services. All paths use the same origin. JSON write contracts and panel cookies apply unless a row states otherwise. This is source-derived reference documentation, not a captured live OpenAPI specification.

| Path | Methods | Caller / guard | Contract | Source |
| --- | --- | --- | --- | --- |
| `/api/auth` | GET, POST | Public registration/login and Google setup; profile/customer, session and linking checks per action | [Details](account-and-administration-api.md) | [src/server/routes/auth.js](../../../src/server/routes/auth.js) |
| `/api/admin` | GET, POST | super_admin plus access grants; dispatcher also routes separate public notices | [Details](account-and-administration-api.md) | [src/server/routes/admin.js](../../../src/server/routes/admin.js) |
| `/api/businesses` | GET, POST | Approved public catalog GET; vendor ownership for management | [Details](business-and-reservation-api.md) | [src/server/routes/businesses.js](../../../src/server/routes/businesses.js) |
| `/api/vendor` | GET, POST | Vendor plus owned business for operational actions | [Details](business-and-reservation-api.md) | [src/server/routes/vendor.js](../../../src/server/routes/vendor.js) |
| `/api/service-requests` | GET, POST | Customer by default; vendor when view=vendor; scoped records | [Details](business-and-reservation-api.md) | [src/server/routes/service-requests.js](../../../src/server/routes/service-requests.js) |
| `/api/table-reservations` | GET, POST | Public view=restaurants; customer or vendor elsewhere | [Details](business-and-reservation-api.md) | [src/server/routes/table-reservations.js](../../../src/server/routes/table-reservations.js) |
| `/api/places` | GET | Public reviewed-place projection/details | [Details](geography-environment-and-content-api.md) | [src/server/routes/places.js](../../../src/server/routes/places.js) |
| `/api/pois` | GET | Public alias of reviewed-place list | [Details](geography-environment-and-content-api.md) | [src/server/routes/pois.js](../../../src/server/routes/pois.js) |
| `/api/vendor-places` | GET, POST | Vendor with owned approved compatible business for submission | [Details](geography-environment-and-content-api.md) | [src/server/routes/vendor-places.js](../../../src/server/routes/vendor-places.js) |
| `/api/admin-places` | GET, POST | super_admin owner/reviewer | [Details](geography-environment-and-content-api.md) | [src/server/routes/admin-places.js](../../../src/server/routes/admin-places.js) |
| `/api/waste-map` | GET | Public generalized groups | [Details](geography-environment-and-content-api.md) | [src/server/routes/waste-map.js](../../../src/server/routes/waste-map.js) |
| `/api/waste-reports` | POST | Public intake; validated personal/location data | [Details](geography-environment-and-content-api.md) | [src/server/routes/waste-reports.js](../../../src/server/routes/waste-reports.js) |
| `/api/admin-waste-map` | GET, POST | Owner/assigned collector reads; owner review/assignment | [Details](geography-environment-and-content-api.md) | [src/server/routes/admin-waste-map.js](../../../src/server/routes/admin-waste-map.js) |
| `/api/plasticloop-history` | GET | Public published photos | [Details](geography-environment-and-content-api.md) | [src/server/routes/plasticloop-history.js](../../../src/server/routes/plasticloop-history.js) |
| `/api/admin-plasticloop-history` | GET, POST | super_admin owner (legacy missing access treated as owner) | [Details](geography-environment-and-content-api.md) | [src/server/routes/admin-plasticloop-history.js](../../../src/server/routes/admin-plasticloop-history.js) |
| `/api/travel-notices` | GET | Public published notices | [Details](geography-environment-and-content-api.md) | [src/server/routes/travel-notices.js](../../../src/server/routes/travel-notices.js) |
| `/api/admin-travel-notices` | GET, POST | super_admin owner (legacy missing access treated as owner) | [Details](geography-environment-and-content-api.md) | [src/server/routes/admin-travel-notices.js](../../../src/server/routes/admin-travel-notices.js) |
| `/api/sea-route-visitors` | GET, POST | No login; direction/time/optional ID checks only | [Details](geography-environment-and-content-api.md) | [src/server/routes/sea-route-visitors.js](../../../src/server/routes/sea-route-visitors.js) |
| `/api/images` | GET, POST, PATCH, DELETE | GET public; writes require IMAGE_ADMIN_TOKEN bearer token | [Details](media-api-and-error-contracts.md) | [src/server/routes/images.js](../../../src/server/routes/images.js) |

## Deployment aliases

[vercel.json](../../../vercel.json) rewrites notice routes to `/api/admin?travelNotices=public` or `manage`; service requests to `/api/table-reservations?serviceRequests=1`; and five waste/history routes to `/api/plasticloop?plasticloopRoute=<route-name>`. The dispatcher invokes the appropriate handler, which retains its own permission checks. A path containing `admin` is therefore not sufficient evidence that every branch is authenticated.

[scripts/local-api.js](../../../scripts/local-api.js) maps logical routes directly for local development. Twelve source API entry files serve the logical routes in production. The local adapter parses POST/PATCH JSON with a 4.5 MiB body ceiling; hosting ingress behavior should be checked independently.

Most handlers return `{error: "message"}` on known failures and no-store responses. Successful shapes vary by route; do not expect one universal envelope. See the [error contract](media-api-and-error-contracts.md) before implementing a consumer.
