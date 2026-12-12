# Restaurant table reservations

Food & Drinks includes a compact restaurant reservation section below the food collections. Each card shows only the restaurant name and location and links to `#/restaurant/<vendor-id>`. The detail page shows vendor photos, booking hours, location/map directions, contact details and the table reservation form. Booking hours are the configured reservation window, not independently verified general opening hours. Approved restaurant service posts are grouped by vendor account, so several dishes from one account share one restaurant card and one table pool. This follows the current one-business-profile-per-vendor model; separate physical restaurants require separate vendor accounts.

## Vendor setup and notifications

Open **Reservations → Restaurant table availability** after a restaurant post is approved. Enter the actual number of reservable tables and opening/closing times. No capacity or hours are invented. Restaurants without settings remain visible but cannot accept named table requests. Their approved dish posts can still receive owner-managed seating requests through Contact & book.

Client table reservations appear at the top of Reservations, separately from existing inventory/party-size reservation records. The capacity unit is a **table**, not a seat. Vendors must allocate a table pool for online bookings that does not overlap separately managed walk-in or inventory seating allocations.

A banner across the vendor workspace shows unread booking/cancellation updates. Updates persist in MongoDB, refresh every 30 seconds while the portal is open, and can be marked read individually. These are in-app notifications, not email, SMS or push notifications.

## Client flow

Sign in with a client account, select a restaurant, date and start/end times, check availability, select labeled tables (A1, A2, B1, B2, etc.), enter the number of guests and send the request. The restaurant owner must confirm or decline with a reply. Pending requests do not hold tables. Labels are stable identifiers generated from the vendor’s configured table count; they do not represent a surveyed floor plan. Both portals show the exact selected labels. Table-specific overlaps are checked again under the same transaction lock when the owner confirms; only one competing request can confirm the same tables. Older quantity-only bookings conservatively hold unassigned tables until they finish or are cancelled. All times use Asia/Dhaka (UTC+06:00). Bookings must start in the future, within 180 days, last at least 30 minutes, finish on the same day and fit within configured hours. The client sees a request reference and can review owner replies and cancel pending or future bookings in the same section or My bookings. No payment is taken.

## Persistence and protections

`api/table-reservations.js` delegates to `src/server/routes/table-reservations.js`. Public restaurant summaries contain only approved listing details and booking settings. Booking/contact records require the owning vendor or client session.

`restaurantTables` stores one configuration per vendor ID. `tableReservations` stores pending requests, confirmations, declines, cancellations, guest counts, owner replies and unread notification state. A MongoDB transaction writes the configuration document before checking overlapping bookings, serializing competing bookings and capacity changes. Half-open time intervals permit a booking ending at 20:00 and another starting at 20:00. Settings cannot invalidate future confirmed bookings. A unique customer/request reference makes submission retries idempotent. Existing confirmed reservations retain their status. Existing MongoDB transaction support (replica set/Atlas) is required, as for the existing reservation APIs. No new environment variables are required.

## Verification

Unit tests cover Dhaka date/time boundaries, invalid quantities, overlapping/adjacent intervals, cancelled bookings, operating hours and authentication. `tests/table-reservations-integration.test.js` uses a disposable database when `TEST_MONGO_URI` is provided and checks concurrent confirmations, repeat requests, ownership, notifications, cancellation and capacity edits. Never point it at the application database. The integration test was executed against a disposable local replica set during the service-request update; see the work tracker for results.

Production build and local routing checks cover the three portals and the new API route. Live booking and visual browser checks remain to be performed against a configured test deployment.
