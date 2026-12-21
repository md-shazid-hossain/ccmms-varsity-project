# Member 5 — Review UI and frontend API integration

## Proposed responsibility

Admin queue and review screens, resident complaint details, clarification response, audit timelines and RTK Query API/cache integration.

## Presentation and demonstration

Open frontend/src/lib/redux/api.ts and the admin/user complaint detail pages. Explain request authorization, cache invalidation and the review workflow. Review the newly created complaint as admin, choose a priority, request clarification, then sign in as the resident and respond. Show the timeline and optionally reject a separate test complaint.

## How to use

These are your assigned source files for the reconstructed Update 2 milestone. They depend on the other team members' packages. Merge all five code folders or run the combined project. See UPDATE2_GUIDE.md. Explain the actual code and only claim work you really did.

## Assigned files (7)

- `frontend/src/app/admin/complaints/[id]/page.tsx`
- `frontend/src/app/admin/complaints/page.tsx`
- `frontend/src/app/admin/page.tsx`
- `frontend/src/app/user/complaints/[id]/page.tsx`
- `frontend/src/lib/api.ts`
- `frontend/src/lib/redux/api.ts`
- `frontend/src/lib/redux/hooks.ts`
