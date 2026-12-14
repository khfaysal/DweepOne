# F-02 — Password accounts and panel sessions

## Summary, purpose and importance

Authenticate eligible accounts using panel-scoped opaque sessions and deny unauthorized or expired-session access. Panel-scoped sessions let the same deployment protect customer, provider and administrative operations independently.

**Implementation status:** Implemented.

**Roles:** Customer, vendor, super_admin and unauthenticated registrants.

## Functional requirements

- [FR-02](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-02): Authenticate eligible accounts using panel-scoped opaque sessions and deny unauthorized or expired-session access.
- Enforce the specific rules in [VR-02](../04-Validation-and-Security/input-validation-catalog.md#vr-02) and expose the failure states described below.

## Preconditions and postconditions

**Before:** For live registration/login, MongoDB and required indexes/transaction support are available. Public registration is customer/vendor only.

**After:** Login returns a public user plus cookie; logout revokes that panel session. Registration creates an account but does not itself sign in.

## Step-by-step workflow

1. Choose the appropriate panel and submit email/password.
2. Normalize email, enforce attempt limits, locate the account and verify scrypt hash.
3. Check panel-role compatibility; store a session-token hash and issue the cookie.
4. For protected calls, validate session expiry/account epoch and then the domain permission.

## Business logic

Identity storage separates the global users email registry from clients/vendors/superAdmins. Legacy account reads remain possible without automatic migration. Disable/enable increments epoch to invalidate prior sessions.

## Input validation rules

Name 1–100 trimmed characters; normalized email up to 254 with format check. New customer passwords 12–128 characters; vendor/admin 8–32. Attempt windows are 15 minutes, with IP and applicable email limits.

## Authorization checks

X-Dweep-Panel selects client/vendor/super-admin session namespace. requireRole rejects missing or wrong-role users; individual handlers add access/ownership rules.

## Error handling

400 malformed input or role, 401 credentials/session, 403 wrong panel or disabled account, 409 duplicate email, 429 attempts. Unexpected failures use the shared 503 response.

## Database and storage operations

users plus one role collection are created transactionally. sessions stores hashed tokens, userId, panel, epoch and expiresAt; authAttempts uses expiration indexes.

## Implementation references

- [src/shared/panels/Account.jsx](../../src/shared/panels/Account.jsx)
- [src/server/auth.js](../../src/server/auth.js)
- [src/server/account-storage.js](../../src/server/account-storage.js)
- [src/server/routes/auth.js](../../src/server/routes/auth.js)

## Relevant diagrams

- [D03 — Actors and authorized use cases](../05-Diagrams/D03-actors-and-use-cases.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D07 — Password login and session validation](../05-Diagrams/D07-password-login-and-session-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001) | new passwords use inclusive role-specific length limits | PASS |
| [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002) | guest sessions, anonymous access, account roles and request boundaries | PASS |
| [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003) | panel scope validation and sign-out cookies isolate each workspace | PASS |
| [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004) | accounts, roles, independent applications, session revocation and expiry against MongoDB | NOT RUN |
| [TC-096](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-096) | account roles have separate collections and the shared identity index excludes credentials | PASS |
| [TC-097](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-097) | profile and service media paths isolate role, owner and business | PASS |
| [TC-098](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-098) | profile themes retain existing categories and map new types to supported applications | PASS |

[MAN-02](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-02) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Customer/vendor registration, role-scoped login/logout, password hashing, cookies, revocation and separate account storage. MongoDB integration NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
