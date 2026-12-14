# Media API and error contracts

## Generic registry versus role uploads

`/api/images` is a separate maintenance API. GET lists up to 100 nonarchived rows ordered by digest ID, with optional `after`; GET `?id=...` returns one. IDs/cursors must be 64 lowercase hexadecimal characters. POST uploads canonical base64 bytes and metadata; PATCH `?id=...` changes metadata; DELETE archives and returns 204. Mutations require `Authorization: Bearer <IMAGE_ADMIN_TOKEN>` with timing-safe hashed comparison. This token must remain server-side; an admin login cookie does not replace it.

Image bytes are limited to 3 MiB and recognized JPEG, PNG or WebP headers. Generic metadata uses bounded name/category/alt fields and a decorative-image exception for empty alt. Content digest IDs support registry deduplication. Archive removes the record from public lookup but is not CDN destruction. [images.js](../../../src/server/images.js) and [images route](../../../src/server/routes/images.js) are authoritative.

Customer/vendor/admin profile photos and vendor service galleries use role/ownership session checks in their own routes and role-specific Cloudinary folders. Vendor galleries cap at ten photos. Historical carousel uploads use the owner history handler and maintain history-specific metadata/cleanup. The generic registry is not the authoritative table for every role-specific asset.

## Shared endpoint response behavior

| Status | Meaning and example |
| --- | --- |
| 200 / 201 | Successful read/update or creation, with route-specific JSON envelope |
| 204 | Logout or generic-image archive; no response JSON |
| 400 | Invalid input, unknown action, malformed ID or date |
| 401 | Authentication absent/invalid, or maintenance token missing |
| 403 | Wrong role/access, disabled account, ownership permission denial or explicit cross-origin write |
| 404 | Missing resource or unsupported dispatcher route where implemented |
| 405 | Unsupported HTTP method; Allow header identifies supported methods |
| 409 | Stale revision, duplicate request reference, unavailable state/capacity or publication slot conflict |
| 413 | Local adapter body exceeds 4.5 MiB |
| 415 | JSON content type required |
| 429 | Authentication attempt limit exceeded |
| 502 / 503 | Typed media provider failures where propagated / unavailable configuration or shared unexpected-error fallback |

Most route handlers use [endpoint](../../../src/server/http.js), return `{error: "message"}` for controlled failures, and set Cache-Control no-store and Vary Cookie. Explicit cross-origin POSTs are denied; callers without Origin are still possible. JSON POST bodies must be objects, not arrays. Domain guards still determine authorization.

The generic images handler does not use that wrapper: 405/415 can have empty bodies; unexpected failures return 503 image-service-unavailable; no shared Vary/origin behavior should be inferred. Browser clients must handle both JSON error and empty responses. Cloudinary helper errors do not mean every outer handler preserves the same status; read the specific route's catch path.

No provider credentials or sample production URLs are disclosed. Live uploads, replacement cleanup and CDN response latency are NOT RUN; [manual plan](../../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md) defines future evidence.
