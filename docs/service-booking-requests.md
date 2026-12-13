# Visitor contact and booking requests

Every vendor listing in Stay, Food & Drinks, Rides and Sea Experiences now has **Contact & book**. The panel displays the listing’s public business contact, if provided. Visitors sign in with a customer account to submit dates, Dhaka times, quantities, guest count, contact and a message. Stays include check-out; food supports dish orders or seating requests; rides include pickup; rides, seats and sea experiences include an end time. Missing public contact is stated explicitly; requests still reach the owner’s portal.

**My bookings** (`#/account`) shows the signed-in visitor’s service requests, owner replies and named table requests. Vendors use **Reservations → Visitor booking requests** for all their posts, with an unread notification on other vendor pages. Both views refresh every 30 seconds and support older records. Vendors confirm or decline with a reply; visitors can cancel pending requests or future confirmations. Vendor cancellation also requires a reply. No email/SMS delivery or payment processing is included.

The vendor request cards use content-based height. Their reply, availability checkbox and action buttons stay together; the checkbox has its own size so workspace-wide input styling cannot compress its label or stretch a card. Cards remain separate at desktop and mobile widths.

## Confirmation and availability

Submitting a request does not confirm a booking. General service requests are owner-managed: the owner must check all bookings, availability and price before confirming, including separately managed walk-ins and inventory reservations. Confirmation requires an explicit availability acknowledgement and a reply. These requests do not allocate inventory items or named restaurant tables automatically; owners must account for them when managing inventory. This allows approved posts without inventory setup to accept enquiries and requests without inventing stock or prices.

Named restaurant tables retain their dedicated availability pool. Their submissions now start pending too; the vendor confirms or declines with a reply. Confirmation atomically rechecks the selected tables, booking hours, approved restaurant and future date. A pending request does not hold tables. Guest count is supplied for the restaurant to check seating suitability. Generic seating requests and inventory seating must be reconciled manually with this separate pool. See [restaurant reservations](restaurant-reservations.md).

## API and data integrity

`/api/service-requests` supports authenticated GET and POST. `view=vendor` requires a vendor session; all other views require a customer session. GET is scoped to the authenticated owner/customer. POST accepts `request` (customer), `confirm`/`decline` (vendor), and scoped `cancel`/`read`. Public catalog responses expose only the supplied business contact, not owner account details.

`serviceRequests` stores listing and contact snapshots, customer/owner IDs, the initial message, latest owner reply, status, revision and independent read timestamps. The owner and listing type are derived from the approved database record. Creation and confirmation serialize against listing moderation/deletion. A unique customer/request UUID prevents duplicate submissions; revisions reject stale decisions and stale notification acknowledgements. Current/future confirmed service requests prevent listing deletion. Existing requests remain visible after a listing is suspended, and can be declined or cancelled under the normal rules.

The existing `api/table-reservations.js` function dispatches the service request endpoint through a Vercel rewrite, keeping the deployment within its existing function budget. Local Vite routing exposes the same URL. Existing MongoDB replica-set/Atlas transaction support is required; no new environment variables or application dependencies were added.

## Verification and handoff

`tests/service-requests.test.js` covers field validation, future Dhaka dates, type derivation, status transitions, authentication, same-origin protection and deployment routing. `tests/service-requests-integration.test.js` uses an isolated disposable database for actual owner/customer authorization, request replay, competing decisions, notifications, suspension and deletion protections. The table integration test verifies competing pending requests can coexist but only one can confirm overlapping tables.

Run `TEST_MONGO_URI=mongodb://127.0.0.1:<port> npm test` against a disposable local replica set; tests create and remove randomly named databases. Never use the application database for tests.

Manual review: check the four forms on desktop/mobile, complete a request as a client, confirm it from the owning vendor’s Reservations screen and check the reply in My bookings. Check real business contact details and availability before accepting bookings. Production data and browser visual behavior have not been verified by these tests.
