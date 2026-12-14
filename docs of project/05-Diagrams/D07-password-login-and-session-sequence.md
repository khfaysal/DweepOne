# D07 — Password login and session validation

## A. Diagram Title

D07 — Password login and session validation.

## B. Brief Introduction

Ordinary authentication uses server-stored opaque sessions scoped to each panel.

## C. Purpose of the Diagram

Explain the credential-to-cookie lifecycle without mislabeling the app as JWT-based authentication.

## D. Diagram

```mermaid
sequenceDiagram
  actor U as Account holder
  participant UI as Account form
  participant API as Auth API
  participant DB as MongoDB
  U->>UI: Email and password
  UI->>API: POST login and X-Dweep-Panel
  API->>DB: Rate counters and normalized-email lookup
  API->>API: Scrypt compare, disabled check, panel-role check
  alt Invalid credentials or wrong panel
    API-->>UI: 401 or 403
  else Allowed
    API->>DB: Revoke session identified by panel cookie, store new token hash
    API-->>UI: Public user and HttpOnly cookie
  end
  UI->>API: Later protected request with cookie
  API->>DB: Session expiry and account epoch lookup
  API-->>UI: Scoped data or authorization error
  U->>UI: Sign out
  UI->>API: POST logout
  API->>DB: Delete panel session
  API-->>UI: Expired cookie and 204
```

## E. How the Diagram Works

1. Login normalizes email and applies shared attempt limits before credential verification.
2. Password hashes are derived with scrypt and checked using timing-safe comparison.
3. The response contains a public user and cookie; only the token hash is stored in sessions.
4. Every protected request checks expiration, panel, disabled state and epoch. Logout revokes only the requested panel session.

## F. Importance to This Project

Teachers can trace both authentication and subsequent authorization rather than assuming login permanently trusts the browser.

## G. Relationship to the Actual Implementation

- [src/server/auth.js](../../src/server/auth.js)
- [src/server/routes/auth.js](../../src/server/routes/auth.js)
- [src/shared/panels/Account.jsx](../../src/shared/panels/Account.jsx)
- [src/shared/password-policy.js](../../src/shared/password-policy.js)

Related features: [F-02](../03-Feature-Guides/02-accounts-and-sessions.md).

## H. Validation and Verification

Password bounds, panel isolation and unauthenticated boundary tests pass. Full MongoDB session revocation/expiry integration is NOT RUN. Registration creates an account and does not itself issue this login cookie.

Related named checks: [TC-001](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-001), [TC-002](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-002), [TC-003](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-003), [TC-004](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-004), [TC-096](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-096), [TC-097](../99-Testing-and-Evidence/QA/test-case-catalog-and-results.md#tc-097). See the [QA report](../99-Testing-and-Evidence/QA/documentation-quality-report.md) for diagram syntax verification, which is separate from runtime verification.

## I. Key Takeaway

The server revalidates identity on protected requests; panel cookies isolate workspaces.
