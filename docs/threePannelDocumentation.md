# Saint Martin Dev — Complete Multi-Panel Platform Implementation Documentation

**Project:** Saint Martin Dev — Tourism and Booking Platform  
**Repository:** Existing Saint Martin Dev GitHub repository  
**Development Branch:** `dev`  
**Technology Stack:** To be verified by Codex before implementation  
**Development Approach:** Incremental, secure, and modular

---

## 1. Project Overview

The Saint Martin Dev project currently has an existing customer-facing tourism website.

The objective is to expand this website into a complete multi-vendor tourism and booking platform with three interconnected panels:

1. **Customer Portal** — For tourists to browse services and make reservations.
2. **Vendor Dashboard** — For hotel owners, restaurant owners, and other service providers to manage their businesses.
3. **Super Admin Dashboard** — For the platform owner and authorized administrative teammates to manage the entire system.

All three panels must operate within **one GitHub repository**, sharing appropriate backend services, authentication, MongoDB Atlas, and Cloudinary infrastructure.

The existing customer interface must be preserved.

## 2. Initial Repository Inspection — Mandatory

Before making any changes, inspect the complete existing repository.

Identify:

- Actual frontend framework and version.
- Actual backend framework and version.
- Existing project folder structure.
- Routing and navigation architecture.
- Authentication implementation, if any.
- MongoDB Atlas connection and existing collections.
- Cloudinary configuration and image management.
- Existing APIs and backend services.
- Environment variable loading.
- Package dependencies and build scripts.
- Vercel configuration and deployment requirements.
- Existing customer-facing functionality.

Do not assume the repository already follows a particular architecture.

React, Vite, Node.js, and Express.js have been discussed previously, but their actual implementation must be verified.

**Do not modify files during this inspection.**

Present the findings and recommended architecture before proceeding.

## 3. Recommended Repository Structure

If appropriate after inspection, organize the existing repository into separate frontend and backend directories.

The proposed architecture is:

```text
saint-martin-dev/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── customer/
│   │   │   ├── src/vendor/
│   │   │   └── admin/
│   │   │
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── validators/
│   │   └── app.js
│   │
│   ├── package.json
│   └── .env.example
│
├── docs/
├── .gitignore
├── README.md
└── package.json
```

This is a reference architecture, not a mandatory restructuring instruction.

If the existing repository can support the three panels without significant restructuring, prefer minimal changes.

Do not move existing files or change build configurations without approval.

## 4. User Roles and Access Control

Implement secure authentication and role-based access control (RBAC).

### 4.1 Customer

Customers should be able to:

- Browse hotels, restaurants, and tourism services.
- View publicly available prices and availability.
- Create accounts and log in.
- Make hotel and restaurant reservations.
- View and manage their own bookings.
- Update their personal profiles.

### 4.2 Vendor

Vendors should be able to:

- Register an account.
- Access a limited onboarding dashboard.
- Submit business applications.
- Manage multiple businesses using one account.
- Manage their own approved business listings.
- Update room prices, menus, and service availability.
- Manage reservations associated with their businesses.
- Upload business images through Cloudinary.
- View only their own private business information.

### 4.3 Super Admin

The Super Admin should be able to:

- Review vendor business applications.
- Approve or reject businesses.
- Request corrections to applications.
- Manage registered vendors and customers.
- View all business listings.
- Suspend or reactivate businesses.
- Monitor platform bookings and activity.
- Manage authorized administrative teammates.
- Access administrative audit records.

Administrative teammates must use separate accounts with appropriate permissions.

Never share a single Super Admin login among multiple people.

## 5. Vendor Registration and Approval

Implement a controlled vendor onboarding process.

### Step 1 — Vendor Registration

Allow prospective vendors to register using supported authentication methods.

### Step 2 — Limited Dashboard

After registration, vendors can access an onboarding dashboard.

They cannot publish services or accept bookings before business approval.

### Step 3 — Business Application

Allow vendors to submit:

- Business name.
- Business category.
- Business location.
- Contact information.
- Business description.
- Images.
- Available services.

### Step 4 — Super Admin Review

Applications appear in the Super Admin Dashboard.

Supported statuses should include:

- `pending`
- `approved`
- `rejected`
- `changes_requested`
- `suspended`

### Step 5 — Business Activation

After approval, the vendor can manage and publish that specific business.

Approval must apply individually to each business.

For example, one vendor may have an approved hotel and a pending restaurant.

### Initial Version Restrictions

Do not implement complex identity verification or document verification initially.

The initial objective is to establish functional communication between the Customer Portal, Vendor Dashboard, and Super Admin Dashboard.

Design the system so verification features can be added later.

## 6. Multi-Business Vendor Dashboard

A single vendor account must support multiple businesses.

Example:

```text
Vendor Account
│
├── Hotel A
│   ├── Room Management
│   ├── Pricing
│   ├── Availability
│   └── Reservations
│
├── Hotel B
│   ├── Room Management
│   ├── Pricing
│   ├── Availability
│   └── Reservations
│
└── Restaurant C
    ├── Menu Management
    ├── Food Availability
    ├── Table Management
    └── Reservations
```

Each business must have a unique identifier and a secure ownership relationship with its vendor.

The Vendor Dashboard should provide a business selector.

Backend APIs must verify business ownership before allowing access to private records or modifications.

Vendors may view other businesses' public listings but must not access their private management data.

## 7. Hotel Management

Approved hotel vendors should be able to:

- Add and edit room types.
- Configure room inventory.
- Upload room images.
- Set room prices.
- Configure different prices for different dates.
- Update room availability.
- Manage reservations.
- Mark rooms unavailable.

Support date-based inventory and booking conflict prevention.

Avoid overbooking when multiple customers attempt reservations simultaneously.

## 8. Restaurant Management

Approved restaurant vendors should be able to:

- Add and edit menu items.
- Upload food images.
- Update food prices.
- Mark menu items available or unavailable.
- Configure table inventory or seating capacity.
- Manage reservation time slots.
- View customer reservations.
- Update service availability.

Restaurant booking logic must account for reservation dates, times, party sizes, and available seating capacity.

## 9. Vendor Pricing and Availability Permissions

After business approval, vendors must be able to update routine business information immediately.

Super Admin approval must not be required for:

- Room price changes.
- Weekend or holiday pricing.
- Menu price changes.
- Food availability.
- Room availability.
- Table availability.
- Routine service information.

Changes involving business ownership or other sensitive business identity details may require administrative review.

All modifications must be validated and restricted to authorized businesses.

## 10. MongoDB Atlas Database Architecture

Reuse the existing MongoDB Atlas configuration.

Inspect existing collections before introducing new ones.

Potential collections include:

```text
users
businesses
hotelRooms
roomInventory
restaurantMenus
restaurantTables
bookings
images
adminAuditLogs
```

Implement appropriate relationships and indexes.

Each business must have a unique identifier.

Each vendor must have secure ownership relationships with their businesses.

Booking records should contain the necessary customer, business, date, availability, pricing, and status information.

Use safe database operations to prevent conflicting bookings and inventory inconsistencies.

Do not modify or delete existing production data.

## 11. Cloudinary Integration

Reuse the existing Cloudinary image storage configuration.

Support images for:

- Hotels.
- Hotel rooms.
- Restaurants.
- Menu items.
- Business cover images.
- Other supported tourism services.

Store Cloudinary secure URLs, public IDs, and relevant metadata in MongoDB Atlas.

Validate uploads and restrict permissions.

Never expose Cloudinary API secrets in the frontend.

Do not delete or migrate existing images without explicit approval.

## 12. Frontend Routing

Implement separate route areas for each panel.

Suggested routes:

```text
/                       Customer homepage
/hotels                 Hotel listings
/restaurants            Restaurant listings
/login                  Login
/vendor/register        Vendor registration
/vendor/dashboard       Vendor dashboard
/vendor/businesses      Business management
/vendor/bookings        Vendor reservations
/admin/dashboard        Super Admin dashboard
/admin/vendors          Vendor management
/admin/approvals        Business approvals
/admin/businesses       Business management
```

Adapt routes to the existing application architecture.

Use protected frontend routes for user experience and enforce all permissions independently in the backend.

Preserve existing customer-facing URLs wherever possible.

## 13. Backend API Architecture

Use the existing backend framework after verifying its implementation.

If Express.js is already configured, extend it rather than introducing another backend framework unnecessarily.

Suggested API areas:

```text
/api/auth
/api/users
/api/businesses
/api/vendor
/api/admin
/api/hotels
/api/restaurants
/api/bookings
/api/images
```

Implement:

- Authentication and secure session management.
- Role-based authorization.
- Business ownership verification.
- Request validation.
- Appropriate error handling.
- Secure password hashing.
- API rate limiting where appropriate.
- Consistent API responses.
- Safe environment variable management.

Never trust a vendor ID or role supplied by the frontend without server-side verification.

## 14. Development Phases

### Phase 1 — Repository Inspection

Inspect the existing repository.

Document its actual architecture and integrations.

Recommend the safest implementation approach.

Do not modify files.

**Wait for approval before proceeding.**

### Phase 2 — Shared Authentication and Backend Foundation

Implement:

- Customer and vendor authentication.
- Administrative authentication.
- User roles.
- Authorization middleware.
- Business ownership relationships.
- Required MongoDB models.

Preserve existing customer functionality.

### Phase 3 — Super Admin Dashboard

Build the Super Admin Dashboard before the full Vendor Dashboard.

Implement:

- Secure admin login.
- Admin dashboard layout.
- Vendor application management.
- Business approval and rejection.
- Business suspension.
- Basic vendor management.
- Administrative audit logs.

Test the approval workflow.

### Phase 4 — Vendor Dashboard

Implement:

- Vendor registration.
- Limited onboarding dashboard.
- Business application submission.
- Multi-business selection.
- Hotel management.
- Restaurant management.
- Pricing and inventory management.
- Vendor reservation management.

Although the complete Vendor Dashboard follows the Super Admin foundation, implement the minimum vendor application workflow needed to test admin approvals.

### Phase 5 — Customer Portal Integration

Connect approved businesses to the existing customer website.

Implement or integrate:

- Public business listings.
- Availability retrieval.
- Hotel reservations.
- Restaurant reservations.
- Customer booking management.

Preserve existing visual design, animations, responsiveness, and navigation.

### Phase 6 — Testing and Deployment Preparation

Test the complete platform.

Verify:

- Customer registration and login.
- Vendor registration.
- Business application submission.
- Super Admin approval.
- Business rejection and correction.
- Multiple businesses under one vendor.
- Vendor data isolation.
- Price and availability updates.
- Booking creation and cancellation.
- Prevention of conflicting reservations.
- Cloudinary image handling.
- MongoDB connectivity.
- Production builds.
- Vercel compatibility.

Do not deploy automatically.

## 15. Git and GitHub Development Rules

Use the existing GitHub repository.

Perform development on `dev` or a feature branch created from `dev`.

Do not merge into `master` without explicit approval.

Do not push commits automatically.

The project owner will manually review, commit, and push changes.

Use meaningful Conventional Commit messages.

Examples:

```text
feat: implement role-based authentication

feat: add super admin dashboard

feat: implement vendor approval workflow

feat: add multi-business vendor dashboard

feat: integrate hotel management

feat: integrate restaurant management

feat: implement customer booking system
```

Never commit secrets, environment files containing credentials, or private database connection information.

## 16. Security and Data Protection

Implement secure authentication and authorization throughout the application.

Important requirements:

- Vendors cannot modify other vendors' businesses.
- Customers cannot access administrative APIs.
- Vendors cannot grant themselves administrative roles.
- Unapproved businesses cannot publish listings or accept bookings.
- Backend authorization is mandatory.
- Passwords must be securely hashed.
- Sensitive credentials must remain server-side.
- Administrative actions should be auditable.
- Database queries must be appropriately scoped.
- Booking operations must prevent unauthorized changes.

## 17. Important Development Restrictions

1. Do not create separate GitHub repositories for the three panels.
2. Do not redesign the existing Customer Portal.
3. Do not restructure the project without approval.
4. Do not remove existing functionality.
5. Do not introduce unnecessary frameworks or dependencies.
6. Do not expose database or Cloudinary credentials.
7. Do not modify production data.
8. Do not deploy automatically.
9. Do not implement document verification in the initial version.
10. Do not introduce unnecessary microservices.
11. Keep the implementation understandable for a beginner developer.
12. Explain major changes before implementing them.
13. Implement and test one phase at a time.
14. Preserve compatibility with the existing deployment environment.

## 18. Immediate Instructions to Codex

**Begin with Phase 1 only.**

Inspect the entire existing Saint Martin Dev repository.

Determine the actual technology stack and current architecture instead of assuming React, Express, or any particular folder structure.

Produce a report containing:

1. Existing repository structure.
2. Verified frontend and backend technologies.
3. Existing MongoDB Atlas and Cloudinary integrations.
4. Existing routing and authentication systems.
5. Recommended three-panel architecture.
6. Proposed folder organization.
7. Recommended database schema.
8. Authentication and authorization strategy.
9. Required new files and modifications.
10. Potential risks to the existing customer website.
11. Step-by-step implementation sequence.
12. Testing and deployment considerations.

**Do not modify any files during Phase 1.**

After completing the inspection, present the findings and wait for my approval.

Only after approval should implementation begin, following the agreed phases.

**Final Objective:** Transform Saint Martin Dev into a secure, maintainable, multi-vendor tourism platform with Customer, Vendor, and Super Admin panels, while preserving the existing website and maintaining all development within one GitHub repository.