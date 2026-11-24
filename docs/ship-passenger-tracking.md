# Ship passenger entry and return tracking

Status: proposed feature, design only; no ticket issuer, scanner, operator integration, or official passenger count exists in the current application. Added 24 November 2026.

## Goal and boundary

Track each tourist's planned trip, outbound boarding from the mainland, and return boarding from Saint Martin's Island using a unique QR ticket or travel pass. Show expected arrivals, observed boarding, returns, and unresolved passengers for a selected Bangladesh local date. A scan at Cox's Bazar shows that a person boarded for the island; it does not itself prove that the ship arrived or the person disembarked. An optional arrival scan or trusted vessel manifest would improve that distinction.

The [22 October 2025 government notification](https://www.dpp.gov.bd/upload_file/gazettes/59060_89585.pdf) requires Saint Martin tickets through a Bangladesh Tourism Board recognized portal, with a travel pass and QR code. It says the tourist count will **average no more than 2,000 per day**, rather than stating a universal hard limit of exactly 2,000 on every date. The [environment ministry's 12 October 2026 briefing](https://moefcc.gov.bd/pages/press-briefings/%E0%A6%B8%E0%A7%87%E0%A6%A8%E0%A6%9F%E0%A6%AE%E0%A6%BE%E0%A6%B0%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A6%A8%E0%A7%87-%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%AF%E0%A6%9F%E0%A6%A8%E0%A7%87%E0%A6%B0-%E0%A6%B8%E0%A6%AE%E0%A7%9F%E0%A6%B8%E0%A7%80%E0%A6%AE%E0%A6%BE-%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%AF%E0%A6%9F%E0%A6%95-%E0%A6%B8%E0%A6%82%E0%A6%96%E0%A7%8D%E0%A6%AF%E0%A6%BE-%E0%A6%93-%E0%A6%9C%E0%A6%BE%E0%A6%B9%E0%A6%BE%E0%A6%9C-%E0%A6%9B%E0%A6%BE%E0%A7%9C%E0%A6%BE%E0%A6%B0-%E0%A6%B8%E0%A7%8D%E0%A6%A5%E0%A6%BE%E0%A6%A8-%E0%A6%AA%E0%A7%81%E0%A6%A8%E0%A6%B0%E0%A7%8D%E0%A6%AC%E0%A6%BF%E0%A6%AC%E0%A7%87%E0%A6%9A%E0%A6%A8%E0%A6%BE-%E0%A6%95%E0%A6%B0%E0%A6%BE-%E0%A6%B9%E0%A6%AC%E0%A7%87-%E0%A6%AA%E0%A6%B0%E0%A6%BF%E0%A6%AC%E0%A7%87%E0%A6%B6%E0%A6%AE%E0%A6%A8%E0%A7%8D%E0%A6%A4%E0%A7%8D%E0%A6%B0%E0%A7%80-a6t3zx-6acd1dc7e15f56481485b15d) says the visitor number and sailing departure points were under review for the 2026–27 season. A newer official policy must be checked before real operations. The return scan is our proposed process, not a requirement established by these sources.

The [Travel Pass site](https://travelpass.gov.bd/) already lists sailings and available passes. DweepOne must not issue a ticket that appears official, validate an external QR by guessing its format, or claim to enforce a government quota without an authorized operator or government integration. A clearly marked demo can use test tickets and a team-configured daily limit.

## Passenger journey

1. Passenger purchases an authorized ticket for a specific outbound sailing and intended return date. One QR credential represents one passenger, including each person in a group booking. Ticket issuance reserves both a vessel seat and a share of the applicable entry allocation, if DweepOne is authorized to control that allocation.
2. At the Cox's Bazar departure gate, authenticated staff scan the QR. The server checks the issuer, ticket validity, assigned sailing/date, cancellation state, and whether outbound boarding was already recorded. A successful scan records `outbound_boarded` with a server timestamp and gate/operator identity.
3. Optionally, staff or a trusted manifest confirms arrival at Saint Martin. Until then, the dashboard labels the person `boarded for island`, not `on island`.
4. At the Saint Martin return gate, staff scan the same credential in `return` mode. The server requires a valid outbound record and checks the authorized return sailing or an approved change. A successful scan records `return_boarded`; a duplicate scan changes no count.
5. Operators reconcile missing scans, no-shows, cancellations, weather delays, changed return dates, lost tickets and emergency travel through an audited correction flow. A return scan represents boarding from the island; vessel departure or mainland arrival can be confirmed separately if needed.

## Counts and limit policy

Show separate figures for each Asia/Dhaka date: tickets reserved for entry, outbound boarded, confirmed island arrivals (when available), return boarded, and unresolved outbound passengers. Never label `tickets sold` as actual entries, or `outbound boarded minus return boarded` as an exact live island population when scans may be missing or vessels are in transit. Show last sync time and data coverage by operator.

For a demo, a configured daily entry ceiling of 2,000 can prevent new test reservations when the date is full. Production must use an authority-approved policy record with effective dates, source, definition (`daily ceiling` versus `period average`), vessel allocations and exceptions. Enforce the allocation atomically across all participating operators at ticket issue/hold time, not only when a QR is scanned at the gate. A scanner cannot repair oversold tickets. If not all operators feed the same trusted system, the dashboard must say `participating operators only` and must not claim an island-wide total.

## Proposed data and APIs

This is a design contract, not an implemented endpoint list.

| Record | Main fields |
| --- | --- |
| `sailings` | Operator, vessel, direction, departure/arrival place, local date/time, licensed capacity, status |
| `travelPasses` | External issuer and ticket reference or demo ID, outbound/return sailing IDs, hashed QR credential reference, status, minimal passenger reference |
| `boardingEvents` | Pass ID, event kind, sailing ID, gate, operator/staff ID, server time, idempotency key, correction link |
| `entryPolicies` | Effective dates, source URL/document, rule type, allocation, version and approver |

Candidate APIs: staff-only ticket/QR verification, outbound scan, return scan, correction/reconciliation and dashboard counts. An authorized issuer integration would create or synchronize a pass after ticket purchase. Use a server-verified opaque or signed QR credential with expiry; do not trust data embedded in the QR alone. Never put a national ID, phone number, or full passenger profile in the QR. Store only necessary passenger details, restrict who can see them, and define a retention period with the operator/authority.

## Acceptance tests for implementation

- Each passenger has a unique valid credential. Forged, cancelled, wrong-date and wrong-sailing credentials fail with a useful staff message.
- Repeated or simultaneous scans of the same pass and direction record one boarding event and one count only.
- A return scan without an outbound scan is flagged for supervised reconciliation; it does not silently create an entry.
- Two simultaneous ticket purchases cannot exceed an authorized shared allocation or vessel capacity.
- Date changes, cancellation, no-show and delayed return update reserved counts and preserve event history.
- Staff can see only their permitted gates/sailings; supervisors can review every correction and its reason.
- An offline scanner queues evidence but clearly shows `unverified`; it cannot promise admission or authoritative quota availability until the server validates and syncs.
- The dashboard distinguishes sold/reserved, boarded, arrived, returned and unresolved counts, with source coverage and last update time.

## Delivery sequence and ownership

1. Confirm the responsible ticket issuer, operator participation, QR verification contract, scan locations and current official policy. Obtain integration permission before handling real passes.
2. Build a clearly marked demo with test QR passes, staff scanner, outbound/return state machine and daily dashboard using the existing React/Vite and Node/MongoDB stack.
3. Add the authorized issuer integration, shared allocation service, production permissions, reconciliation and field tests only after the contract and operational roles are known.

See `docs/work-tracker.md` to assign separate owners and file paths before implementation. This module will touch the customer panel, a new scanner/staff view, API/server code, MongoDB collections and shared authentication; neither current vendor nor admin permissions should automatically grant boarding access.
