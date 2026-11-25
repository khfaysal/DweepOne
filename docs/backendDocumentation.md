# Backend Development and Image Migration — Codex Implementation Instructions

## 1. Project Overview

This project is an existing tourism website developed using **React + Vite**, hosted on **GitHub**, and deployed through **Vercel**.

The frontend has already been developed, and the website is functioning correctly.

The next objective is to implement a backend infrastructure using:

- **MongoDB Atlas** — Database for image URLs, metadata, and future dynamic content.
- **Cloudinary** — Cloud storage and delivery of website images.
- **Node.js** — Backend runtime.
- **Express.js or Vercel Serverless Functions** — Select the most appropriate backend architecture after analyzing the existing project.

The implementation must preserve all existing frontend functionality and design.

## 2. Analyze the Existing Project First

Before making changes, thoroughly inspect the repository.

Identify:

- Existing project architecture and dependencies.
- All image files and their locations, including `public`, `src/assets`, and other directories.
- How images are currently imported and referenced.
- Existing React components and image galleries.
- Current routing and deployment configuration.
- Existing environment variables.
- Whether backend infrastructure already exists.

**Important:** Do not immediately modify the project.

First, provide an analysis of the current architecture and a proposed implementation plan.

Avoid introducing unnecessary dependencies or restructuring existing components.

## 3. Backend Architecture

Implement a secure, maintainable backend supporting MongoDB Atlas and Cloudinary.

The backend should support:

- Database connection management.
- Image metadata management.
- Secure image uploads.
- Image retrieval.
- Image updates and deletion where required.
- API error handling.
- Environment variable management.
- Validation of incoming requests.

Choose an architecture compatible with the existing Vercel deployment.

Do not introduce a separate backend hosting service unless technically necessary.

## 4. Cloudinary Integration

Cloudinary will store the website's actual image files.

### Requirements

1. Configure Cloudinary using environment variables.
2. Organize images inside a project-specific Cloudinary asset folder, such as `dweep/images`.
3. Upload existing images while preserving their quality and intended use.
4. Retrieve and store each image's secure URL and public ID.
5. Support image optimization where appropriate.
6. Preserve meaningful filenames and image associations.
7. Ensure images display correctly across desktop and mobile devices.

Do not expose Cloudinary API secrets in frontend code.

## 5. MongoDB Atlas Integration

Use MongoDB Atlas to manage image metadata and support future backend functionality.

Create an appropriate database structure.

### Suggested image document

```json
{
  "name": "tourism-banner",
  "cloudinaryPublicId": "dweep/images/tourism-banner",
  "url": "https://res.cloudinary.com/...",
  "category": "homepage",
  "altText": "Tourism destination banner",
  "createdAt": "2026-11-20T00:00:00Z",
  "updatedAt": "2026-11-20T00:00:00Z"
}
```

Adapt the schema to the actual project requirements.

Implement appropriate indexing, validation, and database error handling.

Avoid storing unnecessary duplicate information.

## 6. Automatic Migration of Existing Images

The project currently contains images stored locally in the repository.

Develop a migration script that can transfer those images to Cloudinary.

### Migration workflow

1. Scan the repository for existing image assets.
2. Identify where each image is referenced.
3. Generate an inventory of images and their usage.
4. Identify duplicate images.
5. Upload appropriate images to Cloudinary.
6. Retrieve the resulting secure URLs and public IDs.
7. Save the relevant metadata to MongoDB.
8. Update frontend references without changing their visual behavior.
9. Verify that every migrated image loads correctly.
10. Produce a migration report.

### Migration safety

- Make the migration repeatable without creating duplicate uploads or database records.
- Preserve the original image files until migration is fully verified.
- Handle failed uploads gracefully.
- Support retrying unsuccessful migrations.
- Provide a dry-run mode before actual migration.
- Do not delete original images automatically.
- Do not modify production data without explicit approval.
- Preserve image dimensions, aspect ratios, and accessibility information.

For static assets that do not require database-driven management, evaluate whether direct Cloudinary URLs are more appropriate than MongoDB lookups.

## 7. Frontend Integration

Update the React frontend to retrieve and display images using the new infrastructure.

Requirements:

- Preserve the existing UI and UX.
- Preserve all animations and transitions.
- Maintain responsive layouts.
- Maintain existing navigation and interactive components.
- Avoid unnecessary changes to CSS or component structures.
- Handle missing images and loading failures.
- Use optimized image delivery where appropriate.

**Do not redesign the website.**

The goal is to replace the existing image storage mechanism, not rebuild the frontend.

## 8. Environment Variables and Security

Use environment variables for all sensitive configuration.

Example backend configuration:

```env
MONGODB_URI=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Create an `.env.example` containing placeholder values.

Ensure:

- `.env` files containing secrets are excluded from Git.
- Database credentials remain server-side.
- Cloudinary API secrets are never exposed through Vite's `VITE_` variables.
- Upload and modification endpoints require appropriate authentication and authorization.
- Uploads have file-type and size validation.
- MongoDB Atlas network access is restricted appropriately.
- Credentials are configured securely in Vercel.

Do not print credentials in logs or migration reports.

## 9. MongoDB Atlas and Cloudinary Account Setup

Guide me through any required manual account configuration.

For MongoDB Atlas, explain how to:

- Create an Atlas project.
- Create a database deployment.
- Configure database access.
- Configure network access.
- Obtain the MongoDB connection string.

For Cloudinary, explain how to:

- Create or access an account.
- Identify the cloud name.
- Obtain the required API credentials.
- Create an appropriate asset folder.
- Configure the integration.

**Important:** Do not assume these accounts or credentials already exist.

Implement everything that can be completed locally first, then explain exactly which configuration values I need to provide through secure environment settings.

## 10. Git Branch and Deployment Workflow

The repository uses:

- `master` — Production branch.
- `dev` — Development branch.

All backend implementation and migration work must be performed on `dev` or a dedicated feature branch created from it.

Do not directly modify or push to `master`.

### Required workflow

1. Inspect the repository and confirm the active branch.
2. Prepare the implementation plan.
3. Implement the backend.
4. Configure MongoDB and Cloudinary integration.
5. Prepare and test the migration script.
6. Migrate images after approval and configuration.
7. Test the updated frontend.
8. Push the tested changes to the development branch when authorized.
9. Create a Pull Request targeting `master` when authorized.
10. Review the Vercel Preview Deployment before merging.

Do not automatically merge the Pull Request.

## 11. Testing and Verification

Before considering the implementation complete, verify:

- Backend connection to MongoDB Atlas.
- Cloudinary upload functionality.
- Correct image metadata storage.
- Image retrieval and rendering.
- Existing frontend functionality.
- Mobile responsiveness.
- Error handling.
- Production build compatibility.
- Vercel Preview Deployment functionality.

Run the project's existing build and test commands.

Add focused tests for the new backend and migration logic where appropriate.

Verify that existing image paths have been replaced correctly and that no broken image references remain.

Do not claim successful testing unless the relevant tests have actually been executed.

## 12. Documentation and Deliverables

Provide the following:

1. Backend implementation and folder structure.
2. MongoDB database schema.
3. Cloudinary configuration.
4. Image migration script.
5. Updated frontend image integration.
6. `.env.example` file.
7. Setup instructions for MongoDB Atlas and Cloudinary.
8. Local development instructions.
9. Vercel deployment configuration instructions.
10. Testing and migration verification report.

Document any limitations, incomplete tasks, or manual steps.

## 13. Implementation Rules

Follow these rules throughout development:

- Analyze before implementing.
- Preserve existing functionality.
- Avoid unnecessary frontend changes.
- Do not expose sensitive credentials.
- Do not delete existing image files prematurely.
- Do not overwrite production data.
- Do not force-push.
- Do not automatically merge into `master`.
- Do not make irreversible changes without approval.
- Prefer maintainable, production-compatible solutions.
- Explain any architectural decisions that introduce additional infrastructure or costs.

## 14. Initial Task for Codex

**Start by analyzing the existing repository.**

Do not immediately begin uploading images or modifying production infrastructure.

First:

1. Identify the existing architecture and image storage locations.
2. Determine the best backend structure for this project.
3. Identify the required MongoDB Atlas and Cloudinary configurations.
4. Propose the safest image migration strategy.
5. Explain the implementation phases and any required manual setup.

After presenting the analysis and implementation plan, wait for my approval before performing migrations, destructive operations, or production-affecting changes.

The final objective is a secure, scalable backend with Cloudinary image storage and MongoDB metadata management, while preserving the existing React + Vite website and its current design.