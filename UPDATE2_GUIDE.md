# CCMMS — Update 2 handoff

This is a reconstructed milestone from the uploaded final project, not evidence of when or by whom the code was originally written. No Update 1 snapshot was supplied. Treat these allocations as proposed responsibilities; adjust them to the actual work done by each member.

## Four-update roadmap (proposed)

| Update | Milestone |
|---|---|
| 1 | Foundation: initial project structure, schema, basic interface and authentication groundwork. Not verified against the actual first presentation. |
| 2 | Account management, reference settings, secure attachments, resident complaint submission and tracking, administrator review/priority/clarification/rejection. |
| 3 | Technician assignment/reassignment and job lifecycle (accept/decline, notes, hold/resume, completion). |
| 4 | Closure/rework, resident feedback and reopening, notifications/overdue scanning, reporting/audit dashboard and final integration/testing. |

Update 2 is cumulative, not exactly 50% by line count. Shared schema and enums are retained for compatibility (including tables and states used by later updates), but later feature controllers/services and interactive pages are removed. The admin home redirects to the queue; the technician home explicitly indicates the next milestone. The original project is unchanged.

## How to use the five packages

Each member ZIP contains their assigned source files under the original backend/ and frontend/ paths and a member guide. These are complementary code packages, not five independent applications. Extract them into the same NEW project folder, preserving the relative paths. The five code trees have no file overlaps. Do not overlay the final-project directory because removed future modules would remain. The combined ZIP already has all five code trees in one folder and is the easiest way to run the demo. Individual guides have different filenames and can coexist.

## Run the integrated project

Prerequisites: Node.js 22+ (use a version compatible with the supplied lockfiles), npm, PostgreSQL, and access to the npm registry for dependencies. Use a dedicated, empty development database, e.g. ccmms_update2. Do NOT connect this milestone to the full project's database. Source configuration uses development schema synchronization, which can change database schema.

1. In PostgreSQL, create the database `ccmms_update2` (e.g. with `CREATE DATABASE ccmms_update2;`).
2. In `backend/`, copy `.env.example` to `.env`. Set DATABASE_URL to your own database URL, JWT_SECRET to a long random value, and DB_SSL=false for ordinary local PostgreSQL or remove/change it for your hosted TLS configuration. Change the example admin password if desired. In `frontend/`, copy `.env.local.example` to `.env.local`.
3. In a terminal opened in `backend/`, run `npm ci`, then `npm run build`, then `npm run start:prod`. Leave this terminal running. The default backend is http://localhost:4000 and Swagger is http://localhost:4000/docs. Development mode creates tables on startup.
4. In another terminal opened in `backend/`, run `node dist/database/seed.js` after the backend has started. This inserts reference data, demo accounts and three sample complaints. The database must be reachable and initialized before seeding. Alternatively, use `npm run start:dev` for further development.
5. In a terminal opened in `frontend/`, run `npm ci` and `npm run dev`. Open http://localhost:3000.

The supplied source dependency versions/lockfiles were preserved. The original environment values and private attachments are excluded. Do not upload real credentials or use the demo passwords in a deployed system. Rotate any live secrets from the original ZIP if it was shared outside trusted channels.

### Seeded local demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@community.local | ChangeMeAdmin123! (unless changed in .env) |
| Resident | resident1@community.local | UserPass12345! |
| Resident | resident2@community.local | UserPass12345! |
| Technician | tech1@community.local | TechPass12345! |

These are sample-only defaults from the project's original seed. Do not use them in a live system.

## Suggested demonstration and smoke checks (perform before class)

1. Member 1: start both servers, open Swagger and show the role-specific workspace.
2. Member 2: demonstrate registration/login and account/profile operations; verify a resident cannot open admin pages or admin API endpoints.
3. Member 3: show categories, locations, and priority settings; attach a small test PNG/PDF to the new complaint with Member 4. Try an invalid file separately and check that it is rejected.
4. Member 4: submit a complaint with an active category/location, note its reference, and find it on the resident list. Verify another resident cannot read that complaint's details.
5. Member 5: log in as admin, find the complaint, set its priority and review it, request clarification, then log in as its owner and respond. Show the updated status and timeline. Use a separate test complaint if demonstrating rejection. Download the test attachment while authorized.

Expected core flow: SUBMITTED -> UNDER_REVIEW -> NEEDS_INFORMATION -> UNDER_REVIEW. Rejection is an alternative from UNDER_REVIEW. Refer to the service for actual transition logic. Technician job processing and closure are not available in this release.

## Verification and limitations

The package was reconstructed from the provided source. Local TypeScript parsing and relative/alias import path checks were performed; full dependency installation, type checking, backend/frontend builds, database setup, and browser/API smoke tests were not performed in this environment. The original starter Jest tests are included for reference but are not validated (the starter e2e route may not reflect the application's module configuration). Run the setup and smoke checks above before class. Use the original project for subsequent milestone work, rather than treating this reduced snapshot as the final repository.

## Member responsibilities and files

### Member 1: Foundation and database

NestJS bootstrap, TypeORM entities, database connection, Next.js app layout, shared UI and role navigation.

Presentation: Open backend/src/app.module.ts, backend/src/database/entities/complaint.entity.ts and frontend/src/components/layout/app-shell.tsx. Explain how entities relate, how validation and CORS are configured, and how role-specific navigation works. Show Swagger at /docs and the workspace shell.

Assigned files: 75. See `MEMBER_1_GUIDE.md` for the complete list.

### Member 2: Authentication and accounts

Registration, login, JWT sessions, role guards, user profiles, admin account management and reset credentials.

Presentation: Open backend/src/auth/auth.service.ts, jwt.strategy.ts, accounts.service.ts and the frontend login/register/profile pages. Explain bcrypt hashing, JWT session validation and role authorization. Register a demo resident, sign in, view a profile, and show admin account management.

Assigned files: 18. See `MEMBER_2_GUIDE.md` for the complete list.

### Member 3: Reference settings and secure attachments

Categories, locations, priorities, reference-data endpoints, admin settings UI, demo seed and private file storage/download.

Presentation: Open backend/src/settings/settings.controller.ts, backend/src/attachments/local-storage.service.ts and attachments.controller.ts. Explain active reference data and file validation (JPEG/PNG/PDF, up to 3, 5 MB each). Show admin settings and upload/download a harmless test file during a complaint demo.

Assigned files: 10. See `MEMBER_3_GUIDE.md` for the complete list.

### Member 4: Complaint backend and submission

Complaint API, DTO validation, reference number, duplicate-submission protection, role-filtered lists, review, clarification, rejection and resident submission/list pages.

Presentation: Open backend/src/complaints/complaints.service.ts and dto/complaints.dto.ts. Explain the submission token, transaction, reference sequence and version checks. Create a complaint as a resident and show it in My Complaints. Explain how the admin review endpoint changes status.

Assigned files: 6. See `MEMBER_4_GUIDE.md` for the complete list.

### Member 5: Review UI and frontend API integration

Admin queue and review screens, resident complaint details, clarification response, audit timelines and RTK Query API/cache integration.

Presentation: Open frontend/src/lib/redux/api.ts and the admin/user complaint detail pages. Explain request authorization, cache invalidation and the review workflow. Review the newly created complaint as admin, choose a priority, request clarification, then sign in as the resident and respond. Show the timeline and optionally reject a separate test complaint.

Assigned files: 7. See `MEMBER_5_GUIDE.md` for the complete list.

## File manifest

`FILE_MANIFEST.tsv` lists each source file, assigned member and SHA-256 checksum.
