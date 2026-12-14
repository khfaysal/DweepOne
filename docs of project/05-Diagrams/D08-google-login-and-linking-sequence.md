# D08 — Google client sign-in and explicit linking

## A. Diagram Title

D08 — Google client sign-in and explicit linking.

## B. Brief Introduction

Google supplies an ID token; DweepOne verifies it and creates its own session.

## C. Purpose of the Diagram

Show browser nonce binding and why matching email alone cannot silently attach a Google identity to an existing account.

## D. Diagram

```mermaid
sequenceDiagram
  participant UI as Client browser
  participant G as Google Identity Services
  participant API as Google auth handler
  participant DB as MongoDB
  UI->>API: POST google-challenge, optional link=true
  API->>DB: Save nonce hash, mode, expiry and optional client ID
  API-->>UI: Nonce and challenge cookie
  UI->>G: Request credential with nonce
  G-->>UI: Signed ID token
  UI->>API: POST google or google-link with credential
  API->>API: Verify signature, audience, issuer, email and nonce
  API->>DB: Consume matching unexpired challenge
  alt Explicit linking with customer session
    API->>DB: Check same account email, insert subject link
  else Existing subject link
    API->>DB: Resolve active client
  else New subject with existing email account
    API-->>UI: 409, require explicit linking
  else New client
    API->>DB: Transaction: identity, client and Google link
  end
  API-->>UI: On success return user and issue panel session
```

## E. How the Diagram Works

1. Challenge creation records sign-in versus link mode, optional user identity and a ten-minute expiry.
2. The server validates the signed credential against the configured audience and browser challenge.
3. A one-use matching challenge is consumed before account resolution.
4. Explicit linking requires an authenticated customer with the same email; existing password/staff accounts are not silently merged.

## F. Importance to This Project

This makes account-takeover defenses and the optional client-only integration understandable.

## G. Relationship to the Actual Implementation

- [src/server/google-auth.js](../../src/server/google-auth.js)
- [src/shared/panels/GoogleSignIn.jsx](../../src/shared/panels/GoogleSignIn.jsx)
- [src/server/account-storage.js](../../src/server/account-storage.js)

Related features: [F-03](../03-Feature-Guides/03-google-sign-in.md).

## H. Validation and Verification

Google verification/configuration tests pass with controlled credentials/mocks. Database linking integration and an actual Google browser sign-in are NOT RUN. The conflict branch terminates without a new session.

Related named checks: [TC-037](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-037), [TC-038](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-038), [TC-039](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-039). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

Google identity verification and DweepOne account ownership are both required.
