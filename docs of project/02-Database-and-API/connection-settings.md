# Connection settings — what each one means

[Connections overview](README.md)

The configuration template is [.env.example](../../.env.example). Developers supply real values in their ignored local environment file or deployment settings. This guide explains names and purpose; it does not store real credentials.

| Service / setting | Why it exists | What to explain |
| --- | --- | --- |
| MongoDB: `MONGODB_URI` | Server connection address and authentication | Private connection string; the backend uses it, not the browser |
| MongoDB: `MONGODB_DATABASE` | Selects the application database | Database name; not a password |
| Cloudinary: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Store uploaded image files | Backend signs authorized uploads; the secret stays server-side |
| Google: `GOOGLE_CLIENT_ID` | Identifies the sign-in application | Public OAuth client identifier; this ID-token flow does not use a client secret |
| Cesium: `VITE_CESIUM_ION_TOKEN` | Optional imagery/terrain access | Browser-visible token; restrict its origins and assets |
| Image maintenance: `IMAGE_ADMIN_TOKEN` | Authorizes image-registry management writes | Private server-side credential, separate from normal account sessions |
| `VITE_CLIENT_URL`, `VITE_VENDOR_URL`, `VITE_ADMIN_URL` | Links between panels | Public addresses, not secrets |

**Google is not Gemini here.** The package manifest, server/shared code, API entry points and configuration template inspected for this update show Google sign-in, not a Gemini integration. No Gemini API key or AI capability is claimed.

## Local addresses

- Client: `http://localhost:5173`
- Vendor: `http://localhost:5174`
- Admin: `http://localhost:5175`

These work only while their development servers are running. For an actual demonstration, use your running local environment or verified deployment; this document does not assert that an external URL is currently reachable.

**Teacher question:** “Where are the photo and its details stored?”

**Answer:** “Cloudinary stores the image file. MongoDB stores the associated application metadata and image reference. The API controls the application's read and write behavior.” Published or known CDN URLs are not equivalent to access-controlled private storage.
