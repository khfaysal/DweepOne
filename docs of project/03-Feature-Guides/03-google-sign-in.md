# F-03 — Google client sign-in and explicit linking

## Summary, purpose and importance

Offer optional Google client sign-in with nonce verification and explicit authenticated linking to an existing client account. Google identity offers an alternative client entry path while preserving control over existing-account linking.

**Implementation status:** Implemented; configuration-dependent.

**Roles:** Customer and new client; staff panels are rejected.

## Functional requirements

- [FR-03](../90-Developer-Reference/Requirements/software-requirements-specification.md#fr-03): Offer optional Google client sign-in with nonce verification and explicit authenticated linking to an existing client account.
- Enforce the specific rules in [VR-03](../04-Validation-and-Security/input-validation-catalog.md#vr-03) and expose the failure states described below.

## Preconditions and postconditions

**Before:** GOOGLE_CLIENT_ID is configured; Google browser identity service and server token verification are available. Linking requires a current customer session.

**After:** A valid new/existing Google identity resolves to a client; sign-in issues a DweepOne session. Linking records an association without silently merging unrelated accounts.

## Step-by-step workflow

1. Request a sign-in/link challenge and receive its browser-bound nonce.
2. Obtain a Google ID token containing that nonce.
3. Verify token signature/audience/issuer/expiration/email and consume the matching challenge.
4. Resolve an existing subject, explicitly link the matching client, or create a new client in a transaction.

## Business logic

An email collision without an existing subject link returns a conflict. This prevents trusting email similarity as permission to attach identities. No application OAuth client secret or authorization-code exchange is implemented.

## Input validation rules

Credential length at most 16000; nonce is 64 hexadecimal characters. Verified email, accepted issuer, matching audience and unexpired exp are checked. Challenge lifetime is ten minutes.

## Authorization checks

Only the customer panel/account path is accepted; link mode additionally binds the challenge to the signed-in client and requires matching email.

## Error handling

503 when unconfigured, 401 invalid/replayed challenge or credential, 403 unavailable client/wrong link account, 409 existing account/link conflict.

## Database and storage operations

googleLoginChallenges TTL records; googleIdentities keyed by Google subject with unique userId. Client identity/link creation uses a transaction; ordinary sessions are reused afterward.

## Implementation references

- [src/shared/panels/GoogleSignIn.jsx](../../src/shared/panels/GoogleSignIn.jsx)
- [src/server/google-auth.js](../../src/server/google-auth.js)

## Relevant diagrams

- [D04 — Identity and commerce logical ERD](../05-Diagrams/D04-identity-and-commerce-erd.md) — includes the diagram's purpose, walkthrough, source and verification notes.
- [D08 — Google client sign-in and explicit linking](../05-Diagrams/D08-google-login-and-linking-sequence.md) — includes the diagram's purpose, walkthrough, source and verification notes.

## Test cases and verification status

The following are named existing checks, not newly fabricated executions. PASS reflects the audited local run; NOT RUN marks skipped database checks. A file can contain both statuses. [Raw evidence and method](../99-Testing-and-Evidence/QA/test-strategy-and-safe-environments.md).

| Test case | Expected behavior / assertion theme | Actual status |
| --- | --- | --- |
| [TC-037](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-037) | Google creates only clients, binds login to one browser, preserves existing accounts and requires explicit linking | NOT RUN |
| [TC-038](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-038) | Google verification checks signature, audience, issuer, expiration, verified email and browser nonce | PASS |
| [TC-039](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-039) | Google configuration is optional and Google routes reject staff panels and cross-origin writes | PASS |

[MAN-03](../99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md#man-03) covers remaining end-to-end/manual verification; no manual PASS is claimed.

## Known limitations

Client-only verified ID-token flow, one-use nonce and explicit existing-account linking. Pure/mock checks pass; live flow and database integration NOT RUN. 

[Feature index](README.md) · [Traceability matrix](../90-Developer-Reference/Requirements/requirements-traceability-matrix.md)
