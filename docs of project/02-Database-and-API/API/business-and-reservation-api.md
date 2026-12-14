# Business and reservation API

The three reservation models have different contracts. A generic service request does not reduce inventory; a pending table reservation does not hold capacity. See [F-07](../../03-Feature-Guides/07-vendor-inventory-bookings.md), [F-08](../../03-Feature-Guides/08-client-service-requests.md) and [F-09](../../03-Feature-Guides/09-restaurant-tables.md).

## Business catalog and vendor operations

GET `/api/businesses?view=stays|food|rides|sea|searoute` returns `{businesses:[...]}` with approved listings, category-specific fields and available menu/services where applicable. Sea-route public projection excludes contact. Without a recognized public catalog, the route requires vendor authentication and returns owned businesses or `?id=...` detail.

POST `/api/businesses` creates an application (action absent or `create`) and returns 201 `{business}` with pending status. `edit`, `resubmit` and `delete` require id/revision/ownership; successful updates return `{business,deleted}`. Resubmission uses the vendor profile and only accepts returned/rejected applications. Deletion guards selected future confirmed commitments and soft-deletes inventory. Approved ordinary edits retain status.

GET `/api/vendor?view=profile` and POST `profile`/`profilePhoto` manage the provider profile. Other GETs require businessId: default returns `{business,items,reservations}`, `view=reservations` a page, and `view=availability` item/date pricing and slot remaining counts. POST operations include `details`, `item`, `date`, `reserve`, `cancel`, `deleteItem`, `photo`, with action-specific itemId/bookingId/businessId fields. The [vendor source](../../../src/server/routes/vendor.js) defines exact optional fields and return envelopes. Business locking prevents conflicting capacity changes; new inventory/reservation creation depends on approval, while some maintenance actions allow other states.

Room date ranges exclude checkout, support 1–90 nights, and apply date overrides before weekend/base rules. Thursday–Saturday is the implemented weekend rule. Confirmed totals are retained, not retrospectively recalculated from later prices.

## Customer service requests

GET `/api/service-requests` lists the current customer's records; `?view=vendor` lists the authenticated owner's records. Responses include the paginated records and unread count. POST uses the same view selection. Customer `request` requires businessId, requestId, dates/times, guest/contact and kind-specific fields. The approved listing determines supported service type; food chooses order/seats; sea-route requests are excluded.

Success returns 200 `{booking}` in pending state. A retry with the same customer/requestId and same content returns the prior record; changed content conflicts. `read`, `confirm`, `decline`, `cancel` require bookingId and revision. Vendor confirmation requires `availabilityChecked:true`, a reply and an approved service; success returns `{saved:true}`. Read timestamps do not themselves increment revision. See [source](../../../src/server/routes/service-requests.js) and [activity diagram](../../05-Diagrams/D10-service-request-activity.md).

## Restaurant tables

GET `/api/table-reservations?view=restaurants` is public and returns `{restaurants}` grouped by vendor owner with optional booking configuration. Customer `view=availability` takes restaurantId (the vendor ID), date/start/end/quantity and returns `{tables,remaining}`. Customer `view=mine` returns a page; vendor `view=vendor` adds unread/config/restaurant.

Vendor POST `settings` sets count/opens/closes; `confirm`, `decline`, `read` act on scoped bookingId. Customer POST `reserve` includes restaurantId, requestId, selected `tables`, date/start/end and guest fields; the request is pending. Both participants can cancel according to state/time rules. Confirmed overlaps consume capacity; adjacent half-open time intervals do not overlap. Confirmation locks the shared configuration and rechecks labels/capacity inside a transaction. See [route](../../../src/server/routes/table-reservations.js) and [D11](../../05-Diagrams/D11-table-reservation-sequence.md).

Validation/state conflicts use 400/409; unauthenticated or wrong-role access uses 401/403. Unavailable or missing scoped resources use action-specific 404/409 responses. Consult the source rather than treating all failures as “not found.” No payment, automated refund or ticket issuance response exists in these contracts.
