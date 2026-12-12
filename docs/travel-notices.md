# Travel notices

The client navigation contains Island Explorer, Plastic Loop, My bookings and Travel notice. How it works and For owners were removed from this navigation; their existing homepage content remains.

`/#/travel-notices` is a public page: no account or session is required. The board shows sourced, published notices newest first, with priority labels and update dates in Asia/Dhaka. It handles loading, empty and unavailable states separately, refreshes every minute and when the window regains focus, and includes manual refresh. No sample travel advisories are seeded.

Super admin owners use **Travel Notice**, immediately before **PlasticLoop** in their portal navigation, to create drafts, edit, publish, unpublish or delete notices. Publishing makes them visible to all visitors; saving a published notice updates its public content. Required fields are title, details, priority and source/issuing authority; the optional source URL accepts HTTP(S). Operators must verify notice content before publishing and unpublish outdated notices. Reviewers, support staff, collectors and clients cannot manage notices.

MongoDB collection: `travelNotices`, initialized automatically with a published/update index. Mutations use revision checks to prevent overwriting concurrent changes; deletion is soft. Public responses project only display fields and disable caching. Existing session and same-origin write protections apply.

Endpoints: `GET /api/travel-notices`; owner-only `GET` and `POST /api/admin-travel-notices`. Production rewrites dispatch through the existing `api/admin.js` function (`travelNotices=public|manage`) to preserve the 12-function deployment budget. Local Vite routes use the same handlers.

Validation: unit and mocked endpoint tests cover validation, anonymous reads, unauthenticated write rejection, publication filtering and the revision-protected lifecycle. Production build and panel routing pass. Live MongoDB publishing and browser visual review remain manual checks: create and publish a sourced notice, open the public page signed out, then edit/unpublish and verify the updated board.
