# Authentication, authorization and data exposure

Password login uses scrypt and opaque random session tokens. The server stores a token hash, not a reusable raw cookie value. Sessions expire after seven days and include panel/account epoch checks. Cookie options include HttpOnly, SameSite=Lax and secure production handling. Authentication is not a general JWT bearer-token design. Registration creates an account without automatically signing in. See [D07](../05-Diagrams/D07-password-login-and-session-sequence.md) and [auth.js](../../src/server/auth.js).

Google authentication is optional and client-only. A ten-minute single-use challenge binds an ID token to the initiated flow. The server validates Google claims and resolves the linked identity. An email match alone does not silently merge existing accounts; explicit authenticated linking is required. This is ID-token verification, not an implemented authorization-code/client-secret exchange. [D08](../05-Diagrams/D08-google-login-and-linking-sequence.md) explains the boundary.

| Boundary | Enforced access | Exposure limitation |
| --- | --- | --- |
| Public catalogs/content | No login for approved listings, notices, published photos | Published fields only; publication still requires owner permission |
| Client requests | Customer's own records; participating vendor's inbox | No general cross-customer read |
| Vendor inventory/businesses | Vendor ownership plus relevant business state | Visible menu alone never grants access |
| Main admin views | Owner/reviewer/support/collector grants | Support reservations view covers `bookings` only |
| History and travel notices | Super-admin owner; legacy missing-access fallback is owner in these handlers | Draft excluded from public API; existing CDN URL may remain publicly reachable |
| Geography review | Owner/reviewer | Imported OSM record is not public verified evidence by default |
| Waste records | Owner or assigned collector for precise records | Public grouped cells suppress small counts and omit contacts |
| Generic image maintenance | Server-side IMAGE_ADMIN_TOKEN bearer credential | Not an ordinary admin session route; never expose token in client code |

Origin checks complement session checks but accept non-browser clients without Origin. Login attempt limits exist; no platform-wide spam protection, MFA, formal penetration test or comprehensive audit of every mutation is claimed. Account disable/enable invalidates prior sessions through epoch changes. Administrative review/account operations include audit records where explicitly implemented.

The [route matrix](../02-Database-and-API/API/route-and-authorization-matrix.md) and [validation groups](input-validation-catalog.md) define exact feature boundaries. Security testing remains scoped to named checks; the [risk register](risks-limitations-and-unverified-assumptions.md) records remaining work.
