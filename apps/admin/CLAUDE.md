# Admin App (Next.js)

## Overview
Admin dashboard at `apps/admin/`, running on port 3402. Sidebar layout with admin-only features.

## Rules

See root `CLAUDE.md` for global rules. Additional admin app rules:

1. **Follow existing patterns** — New pages use the sidebar layout. Routes go in `src/app/`. Components go in `src/components/`.
2. **Admin role enforcement** — All routes require ADMIN role. Do not create routes accessible to non-admin users.
3. **Data fetching** — Use the admin API client from `src/lib/`. Do not create additional API client instances.
4. **Auth** — Admin auth uses API-mediated auth (email/password only, no Google OAuth). Tokens stored as `admin_auth_token`/`admin_refresh_token`. Login verifies ADMIN role. Do not modify auth flow without user approval.
5. **Exports** — Pages use `export default function`. All other components and hooks use named exports.
6. **`'use client'`** — Add `'use client'` directive only when the component uses hooks, event handlers, browser APIs, or React context. Server Components are the default.
7. **`next/image`** — Prefer `next/image` over `<img>` for new image usage.
8. **Forms** — Use `useState` for form state. Do not introduce form libraries without user approval.
9. **Error boundaries** — New route groups must include `error.tsx` and `loading.tsx` files.
10. **No database access** — Do not import from `@mindvalley-ai-advanced/database` or `@prisma/client`. All data access must go through the API via the admin API client.

## Commands
```bash
pnpm --filter admin dev         # Start dev server
pnpm --filter admin build       # Build for production
pnpm --filter admin lint        # Run ESLint
pnpm --filter admin typecheck   # Type check
```

## Structure
- `src/app/` — Pages: dashboard (/), /login, /users, /posts, /documents, /analytics
- `src/components/` — Sidebar navigation, StatsCard
- `src/hooks/` — useAuth
- `src/lib/` — Admin API client (with auth endpoints and token refresh)
- `src/providers/` — AuthProvider, QueryProvider

## Key Patterns
- All routes require ADMIN role
- Sidebar navigation with active state
- DataTable component for user/post/document management
- Separate auth token storage (admin_auth_token)
