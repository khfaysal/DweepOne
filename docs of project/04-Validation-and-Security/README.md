# Validation and security — simple explanation

[Home](../README.md)

**Say this:** “Validation checks whether the submitted data is acceptable. Authentication checks who the user is. Authorization checks whether that user may perform the action. The server enforces these rules.”

| Teacher may ask | Answer using this project |
| --- | --- |
| What is validation? | Checking required fields, supported values, lengths and image formats before accepting data. |
| Why check on the server? | A caller can bypass the screen and send an API request directly. Frontend checks alone are insufficient. |
| What is authentication? | Verifying an account through password login or supported Google sign-in, then using a session. |
| What is authorization? | A vendor may manage their own businesses; administrator actions require the relevant role/grant. |
| Are passwords stored as plain text? | No. Password login uses salted scrypt hashes. |
| Can everyone see waste-report contact details? | No. Public map output generalizes records and excludes private contact information. |
| Is the system completely secure? | We implement specific controls and tests; live verification and a comprehensive security assessment remain incomplete. |

**Example:** A vendor editing another vendor's business must be rejected even if they construct the request manually. Follow the ownership rules in the API reference; hiding an edit button is not the security boundary.

## Detailed references — use when asked

- [Authentication, authorization and data exposure](authentication-authorization-and-data-exposure.md)
- [Validation rules by feature](input-validation-catalog.md)
- [Known risks and unverified assumptions](risks-limitations-and-unverified-assumptions.md)
- [Privacy diagram D13](../05-Diagrams/D13-waste-privacy-and-assignment-flow.md)
