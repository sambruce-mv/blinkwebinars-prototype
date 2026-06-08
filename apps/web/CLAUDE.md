# Web App (Next.js)

## Overview
Consumer-facing Next.js 15 app at `apps/web/`, running on port 3400. Uses App Router with Tailwind CSS.

## Rules

See root `CLAUDE.md` for global rules. Additional web app rules:

1. **Follow existing patterns** — New pages use App Router conventions in `src/app/`. Components go in `src/components/` grouped by feature.
2. **Data fetching** — Use TanStack Query hooks in `src/hooks/`. Use the typed `apiClient` from `src/lib/api-client.ts`. Do not use `fetch` directly in components.
3. **UI components** — Import from `@mindvalley-ai-advanced/ui`. Only create local components for web-specific UI not suitable for the shared package.
4. **Auth** — Auth is handled by `AuthProvider` via API-mediated auth (no client-side Identity Platform SDK). Do not modify auth flow without user approval.
5. **Exports** — Pages use `export default function`. All other components and hooks use named exports.
6. **`'use client'`** — Add `'use client'` directive only when the component uses hooks, event handlers, browser APIs, or React context. Server Components are the default.
7. **`next/image`** — Prefer `next/image` over `<img>` for new image usage. Provides optimization, lazy loading, and layout shift prevention.
8. **Forms** — Use `useState` for form state. Do not introduce form libraries (React Hook Form, Formik) without user approval.
9. **Error boundaries** — New route groups must include `error.tsx` and `loading.tsx` files.
10. **No database access** — Do not import from `@mindvalley-ai-advanced/database` or `@prisma/client`. All data access must go through the API via `apiClient`.

## Commands
```bash
pnpm --filter web dev         # Start dev server
pnpm --filter web build       # Build for production
pnpm --filter web lint        # Run ESLint
pnpm --filter web typecheck   # Type check
```

## Structure
- `src/app/` — App Router pages (/, /login, /signup, /posts, /posts/[id], /posts/new, /search)
- `src/components/` — Layout (header, footer), posts (card, list), search (bar, results)
- `src/hooks/` — useAuth, usePosts (TanStack Query)
- `src/providers/` — AuthProvider (API-mediated), GoogleOAuthProvider, QueryProvider
- `src/lib/` — api-client (typed fetch wrapper with token refresh)

## Key Patterns
- API-mediated auth: API issues JWT access/refresh tokens, stored in localStorage. Google Sign-In via @react-oauth/google
- API calls through typed `apiClient` in `src/lib/api-client.ts`
- Data fetching with TanStack Query hooks
- UI components imported from `@mindvalley-ai-advanced/ui`
- Tailwind v4 CSS-first config (no tailwind.config.ts, theme defined in globals.css)
