# Database and API connections

[Home](../README.md)

**Say this:** “The screen sends a request to our API. The server checks the request and the user's permission, reads or updates MongoDB, and returns the allowed result. Photos are stored in Cloudinary.”

```text
Visitor / Vendor / Admin screen
             |
             v
      Node.js API server -----> MongoDB: account and business records
             |
             +---------------> Cloudinary: uploaded image files
```

| Term | Simple meaning | Project example |
| --- | --- | --- |
| Frontend | The screen a person uses | Visitor, vendor and admin React panels |
| API | A controlled entry point for requests | `/api/businesses` |
| Backend | Code that checks and processes a request | Node route handlers and domain helpers |
| Database | Stored application records | MongoDB accounts, businesses and reservations |
| External service | A separate provider our code uses | Cloudinary images, Google sign-in, Cesium maps |

## A request you can explain

A visitor opens a service catalog → the frontend requests public business data → the server returns approved public fields → the page displays the listings. Creating or editing a business requires the appropriate authenticated owner. The browser does not receive MongoDB credentials or connect directly to MongoDB.

## Open the detail your teacher asks for

- [Connection settings and credential purposes](connection-settings.md).
- [API routes and who may call them](API/route-and-authorization-matrix.md).
- [Database collections and their purposes](Database/collection-dictionary.md).
- [Database relationships and transactions](Database/relationships-indexes-and-transactions.md).
- [Architecture and application folders](Architecture/application-structure.md).
- [Visual system architecture](../05-Diagrams/D01-system-architecture.md).

These are source-based descriptions, not proof that the configured live database or external account is available.
