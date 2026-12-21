# Member 2 — Authentication and accounts

## Proposed responsibility

Registration, login, JWT sessions, role guards, user profiles, admin account management and reset credentials.

## Presentation and demonstration

Open backend/src/auth/auth.service.ts, jwt.strategy.ts, accounts.service.ts and the frontend login/register/profile pages. Explain bcrypt hashing, JWT session validation and role authorization. Register a demo resident, sign in, view a profile, and show admin account management.

## How to use

These are your assigned source files for the reconstructed Update 2 milestone. They depend on the other team members' packages. Merge all five code folders or run the combined project. See UPDATE2_GUIDE.md. Explain the actual code and only claim work you really did.

## Assigned files (18)

- `backend/src/accounts/accounts.controller.ts`
- `backend/src/accounts/accounts.module.ts`
- `backend/src/accounts/accounts.service.ts`
- `backend/src/accounts/dto/accounts.dto.ts`
- `backend/src/auth/auth.controller.ts`
- `backend/src/auth/auth.module.ts`
- `backend/src/auth/auth.service.ts`
- `backend/src/auth/dto/auth.dto.ts`
- `backend/src/auth/jwt.strategy.ts`
- `backend/src/common/decorators/current-user.decorator.ts`
- `backend/src/common/decorators/roles.decorator.ts`
- `backend/src/common/guards/roles.guard.ts`
- `frontend/src/app/(auth)/login/page.tsx`
- `frontend/src/app/(auth)/register/page.tsx`
- `frontend/src/app/admin/accounts/page.tsx`
- `frontend/src/app/profile/page.tsx`
- `frontend/src/components/providers/auth-provider.tsx`
- `frontend/src/lib/redux/auth-slice.ts`
