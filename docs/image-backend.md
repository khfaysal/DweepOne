# Image backend and migration

The React app keeps its existing hash routes, CSS, image elements and alt text. The hero and ferry use a build-time map in `src/client/src/image-manifest.json`. An empty map uses the bundled PNGs. A failed CDN request also falls back to the corresponding bundled PNG. The hero has different alt text in its informative and decorative placements. The frontend does not need a database request to render either image.

## Configure development services

1. In Atlas, create a project and a database deployment. Under Database Access, create an application database user with `readWrite` on `saint_martin_dev`. Under Network Access, allow your development machine's public IP and the approved egress IPs for your Vercel environment. Arrange static egress or private connectivity if the deployment uses changing addresses. Check plan costs before enabling either. Under Connect → Drivers → Node.js, copy the SRV connection string and substitute the database user's percent-encoded credentials. [Atlas setup](https://www.mongodb.com/docs/atlas/getting-started/)
2. Create a Cloudinary account or choose a development product environment. Copy its cloud name and generate an API key and secret under Settings → API Keys. Use a dynamic-folder environment and create `dweep/images` in the Media Library, or let the first upload create it. The server supplies both the asset folder and a deterministic public ID. [Cloudinary Upload API](https://cloudinary.com/documentation/image_upload_api_reference)
3. Copy `.env.example` to `.env.local`. Set `MONGODB_URI`, `MONGODB_DATABASE`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and `IMAGE_ADMIN_TOKEN`. Generate the token using a password manager or `openssl rand -hex 32`. Use server-side variables with these exact names. Use dedicated development credentials and a separate production database, cloud environment and token.

## Develop and deploy

Use Node 24, run `npm ci`, then `npm run dev` for the frontend. Use the Vercel CLI's `vercel dev` from the repository root to run the frontend and API together. Run `npm test` and `npm run build` before deployment.

In Vercel select the Vite preset, repository root, `npm run build` and output directory `dist`. Vercel discovers `src/server/routes/images.js` as a Node function. Set the six server-side variables in Project Settings → Environment Variables, scoped to Development and Preview first. Set the Node version to 24.x. Redeploy after changing variables. The production branch is `master`. Review a preview from `dev` after push authorization, including the welcome voyage, both hero layers, mobile service navigation, and API reads and authenticated writes with a disposable image. Review the cloud name in the generated public manifest before promoting it. A production migration needs separate target configuration and approval.

## HTTP interface

`src/server/routes/images.js` handles requests. `src/server/images.js` owns validation, the cached MongoClient, its connection pool, the index and signed Cloudinary uploads. Every write requires an HTTPS request with `Authorization: Bearer <IMAGE_ADMIN_TOKEN>` outside localhost. Keep this token in trusted operator tools.

| Request | Behavior |
| --- | --- |
| GET /api/images | Lists up to 100 active records in ID order. Pass the last ID as `?after=...` for the next page. |
| GET /api/images?id=… | Reads one active record. |
| POST /api/images | Send JSON containing `name`, `category`, `altText` and `data` (standard padded base64 with no data URI prefix). Accepts PNG, JPEG and WebP up to 3 MiB before encoding. Returns the existing record for identical bytes. |
| PATCH /api/images?id=… | Send JSON with one or more of `name`, `category` and `altText`. |
| DELETE /api/images?id=… | Archives the record and returns 204. Archived records disappear from reads. The CDN asset stays available to deployed pages. Permanent asset removal requires a separate operator decision. |

The `images` collection uses the SHA-256 hex digest of the original bytes as its unique string `_id`. Each document contains the display name, category, alt text, Cloudinary public ID and original secure URL, integer width and height, BSON dates `createdAt` and `updatedAt`, and an `archived` boolean. The compound index on `archived, _id` supports list pagination. Metadata updates never change image identity. Replacing image bytes creates a new record. The size limit leaves room for base64 and metadata in a Vercel function request. [Function limits](https://vercel.com/docs/functions/limitations)

## Migrate the homepage

1. Run `npm run images:inventory` from the repository root. Read `migration-report.json` for source paths, reference locations, byte sizes, hashes, duplicates and eligibility. This command works offline.
2. After explicit approval for the configured target, run `npm run images:migrate`. The script reads `.env.local`, stores selected images and metadata, downloads each original to check its digest, then checks the optimized delivery URL. It writes the frontend manifest atomically after all selected images verify. An interrupted run can be repeated. Immutable public IDs, overwrite protection and MongoDB upserts allow retries after partial writes.
3. Inspect the report and manifest, run tests, build, and review the preview. Commit the reviewed manifest with the intended branch when authorized. To revert delivery, restore the previous manifest and rebuild. Original files stay in the repository.

The inventory checks literal frontend asset paths. New dynamic imports and new image slots need review before enabling migration for them. Third-party provider images and inline SVG artwork retain their existing sources. The four unused directory illustrations remain inventory-only.

## Local verification on 20 November 2026

- The dry run inventoried six PNGs, with six distinct hashes. It selected `passenger-ferry.png` (1,868,193 bytes) and `saint-martin-hero.png` (2,606,843 bytes).
- All four automated tests passed, covering metadata and upload validation, API request rejection, dry-run reference discovery, duplicate detection and manifest preservation. The Vite production build passed.
- A headless Brave smoke test decoded all three local image elements, forced the hero through the error fallback, entered the island and opened a service from the dock. It passed at a 1440-pixel desktop viewport and with a 390-pixel mobile device emulation. The mobile browser reported an effective inner width of 421 pixels. This was a functional check, without a pixel-level visual comparison.
- Live Atlas reads/writes, Cloudinary upload and delivery, and Vercel Preview verification await development credentials, migration approval and an authorized preview deployment.
