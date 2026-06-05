# Guardrails

All rules that AI agents and contributors must follow when working in this monorepo. Rules are organized by scope: global rules apply everywhere, package-specific rules add to the global set.

> **Source of truth**: The `CLAUDE.md` files throughout the repo are the canonical source. This document consolidates them for easy reference.

---

## Global Rules

Apply to all packages and apps in the monorepo.

1. **Planning** — Always use plan mode for non-trivial tasks. Think before acting.
2. **Scope** — One PR worth of work per session. If scope grows beyond the original ask, stop and confirm with the user.
3. **Architecture** — Mirror existing patterns exactly. Do not introduce new patterns, libraries, or architectural approaches without explicit user approval.
4. **No code bloat** — Before creating any new file, function, or utility, search the codebase for existing implementations that can be reused. Prefer editing existing code over creating new code.
5. **Testing** — Tests are required for all features and bug fixes. Refactors and chores must not break existing tests.
6. **Pre-commit** — Run `pnpm turbo build` and `pnpm turbo test` from the repo root. Both must pass before committing.
7. **Git** — Use conventional commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`). Each commit must be atomic — one logical change per commit. Cross-cutting changes get one commit per package in a single PR.
8. **Dependencies** — `devDependencies` can be added freely. Production dependencies require explicit user approval before adding.
9. **Refactoring** — Small refactors are OK (rename, extract helper). Large refactors (restructure module, delete files, change public interfaces) require user approval.
10. **Protected areas** — The following require explicit user approval before modification:
    - Auth: `apps/api/src/common/guards/`, `apps/api/src/domains/auth/strategies/`
    - Database schema: `packages/database/prisma/schema.prisma`, `packages/database/prisma/migrations/`
11. **Database boundary** — Only `apps/api` may import `@mindvalley-ai-advanced/database` or `@prisma/client`. Frontend apps (`web`, `admin`, `mobile`) and shared packages (`shared`, `ui`) must access data through the API. Use `@mindvalley-ai-advanced/shared` for types that cross the API boundary.
12. **Env/secrets** — May read `.env` for debugging. Never commit `.env` files or log secret values. New env vars must be added to `.env.local.example`.
13. **Documentation** — Always update relevant `CLAUDE.md` and `docs/` files when changing code structure or behavior.
14. **TypeScript: no `any`** — Avoid `any`. Prefer proper types, `unknown` with type narrowing, or generics. `any` is acceptable only in edge cases (e.g., third-party type gaps).
15. **TypeScript: props typing** — Use `interface` for component props (`interface FooProps {}`). Use `type` for unions, intersections, and Zod-inferred types (`type Status = z.infer<typeof statusSchema>`).
16. **TypeScript: return types** — Let TypeScript infer return types for React components and hooks. Add explicit return types only on public API functions and shared utilities.
17. **React anti-patterns** — Do not use: array index as `key` in dynamic lists, inline object/array/function literals in JSX props of memoized children, direct DOM manipulation (`document.querySelector`), string refs.

### Security

18. **Input validation** — All user input must be validated using Zod schemas in `packages/shared` before processing. Never trust client-side validation alone; always re-validate server-side via `ZodValidationPipe`.
19. **No raw SQL** — Never use Prisma's `$queryRaw`, `$executeRaw`, `$queryRawUnsafe`, or `$executeRawUnsafe`. All database queries must go through Prisma's type-safe query builder. No exceptions.
20. **No hardcoded secrets** — No API keys, tokens, passwords, connection strings, or secret URLs anywhere in source code — including comments, tests, and seed files. All secrets must come from environment variables at runtime. Use obviously fake values (e.g., `test-api-key-not-real`) in test fixtures only.
21. **Logging & error exposure** — Never log PII (emails, names, phone numbers, tokens, passwords). Error responses to clients must never leak stack traces, database schema details, internal file paths, or raw error messages. Use the existing error envelope `{ error }` with safe, user-facing messages.
22. **No `dangerouslySetInnerHTML`** — Never use `dangerouslySetInnerHTML` in React components. If rich HTML rendering is required, get explicit user approval first and use a sanitization library (e.g., DOMPurify).
23. **File upload validation** — All file uploads must enforce:
    - MIME type allowlist (validate against both the `Content-Type` header and file magic bytes)
    - File extension allowlist
    - Maximum file size limit
    - Files must never be written to disk in the app's directory tree — use external storage (S3, GCS, etc.)
24. **Parameterized queries only** — When interacting with any external data store or service, never construct queries or commands via string concatenation/interpolation with user input. This applies to search queries (e.g., Pinecone, Elasticsearch), cache keys, and any third-party API calls.
25. **Sensitive data in URLs** — Never pass secrets, tokens, or PII as URL query parameters. Use request headers or body instead. Query parameters are logged by proxies, browsers, and CDNs.

---

## App Rules

### API (`apps/api`)

NestJS REST API with domain-driven structure and repository pattern.

1. **Domain structure is strict** — Every domain must have: `controllers/`, `services/`, `repositories/`, `routes/`, `models/`, `__tests__/`, plus `*.module.ts` at root. Do not deviate.
2. **Repository pattern** — All database access goes through `*.repository.ts`. Services must never import PrismaClient directly.
3. **Protected: auth domain** — `src/domains/auth/` (guards, JWT/Identity Platform services) requires explicit user approval to modify.
4. **Protected: Prisma module** — `src/prisma/` wraps the database package. Do not modify without user approval.
5. **Validation** — Use Zod schemas from `@mindvalley-ai-advanced/shared` via `ZodValidationPipe`. Do not use class-validator or inline validation.
6. **Response envelope** — `TransformInterceptor` wraps responses. Do not manually construct `{ data, meta, error }` in controllers.

### Web (`apps/web`)

Next.js 15 consumer app with App Router and Tailwind CSS.

1. **Follow existing patterns** — New pages use App Router conventions in `src/app/`. Components go in `src/components/` grouped by feature.
2. **Data fetching** — Use TanStack Query hooks in `src/hooks/`. Use the typed `apiClient` from `src/lib/api-client.ts`. Do not use `fetch` directly in components.
3. **UI components** — Import from `@mindvalley-ai-advanced/ui`. Only create local components for web-specific UI not suitable for the shared package.
4. **Auth** — Auth is handled by `AuthProvider` via API-mediated auth. Do not modify auth flow without user approval.
5. **Exports** — Pages use `export default function`. All other components and hooks use named exports.
6. **`'use client'`** — Add `'use client'` directive only when the component uses hooks, event handlers, browser APIs, or React context. Server Components are the default.
7. **`next/image`** — Prefer `next/image` over `<img>` for new image usage. Provides optimization, lazy loading, and layout shift prevention.
8. **Forms** — Use `useState` for form state. Do not introduce form libraries (React Hook Form, Formik) without user approval.
9. **Error boundaries** — New route groups must include `error.tsx` and `loading.tsx` files.

### Admin (`apps/admin`)

Next.js 15 admin dashboard with sidebar layout.

1. **Follow existing patterns** — New pages use the sidebar layout. Routes go in `src/app/`. Components go in `src/components/`.
2. **Admin role enforcement** — All routes require ADMIN role. Do not create routes accessible to non-admin users.
3. **Data fetching** — Use the admin API client from `src/lib/`. Do not create additional API client instances.
4. **Auth** — Admin auth uses `admin_auth_token`. Do not modify auth storage or flow without user approval.
5. **Exports** — Pages use `export default function`. All other components and hooks use named exports.
6. **`'use client'`** — Add `'use client'` directive only when the component uses hooks, event handlers, browser APIs, or React context. Server Components are the default.
7. **`next/image`** — Prefer `next/image` over `<img>` for new image usage.
8. **Forms** — Use `useState` for form state. Do not introduce form libraries without user approval.
9. **Error boundaries** — New route groups must include `error.tsx` and `loading.tsx` files.

### Mobile (`apps/mobile`)

Bare React Native app with NativeWind and React Navigation.

1. **Follow existing patterns** — Screens in `src/screens/`. Navigation in `src/navigation/`. Use the same navigator structure.
2. **No shared UI package** — Mobile does not use `@mindvalley-ai-advanced/ui`. Build components locally. Only import `@mindvalley-ai-advanced/shared` for types/schemas.
3. **Styling** — Use NativeWind. Do not use `StyleSheet.create` unless NativeWind cannot express the style.
4. **Metro config** — Do not modify `metro.config.js` without user approval.
5. **Exports** — Screen components use named exports. Navigation components use named exports.
6. **Typing** — Properly type navigation props using React Navigation's typed param lists. Do not use `any` for navigation/route props.
7. **Forms** — Use `useState` for form state. Do not introduce form libraries without user approval.

---

## Package Rules

### Database (`packages/database`)

Prisma schema and generated client for PostgreSQL.

1. **Protected area** — `prisma/schema.prisma` and `prisma/migrations/` require explicit user approval before modification.
2. **Migration workflow** — After approved schema changes: run `db:migrate` then `db:generate`. Update `prisma/seed.ts` if new models need seed data.
3. **No direct imports** — Other packages import from this package's exports, never from `@prisma/client` directly.
4. **Schema conventions** — Models: `PascalCase` singular. Fields: `camelCase`. Enum values: `UPPER_SNAKE_CASE`.
5. **Schema linting** — `prisma-lint` enforces naming conventions, required fields, and field ordering. Run `pnpm --filter @mindvalley-ai-advanced/database lint` to check. See `.prismalintrc.json` for rules.

### Shared (`packages/shared`)

Shared types, Zod schemas, DTOs, and constants.

1. **Follow existing patterns** — Types in `src/types/`, Zod schemas in `src/schemas/`, DTOs in `src/dto/`, constants in `src/constants/`. No new top-level directories.
2. **Barrel exports** — Every new file must be re-exported from the appropriate `index.ts`.
3. **Zod is source of truth** — Define Zod schema first, then infer TypeScript type via `z.infer<>`. Do not maintain separate schema and type that can drift.
4. **No runtime deps** — Only Zod is acceptable as a runtime dependency. Adding others requires user approval.

### UI (`packages/ui`)

Shared React component library (shadcn-inspired, CVA + Tailwind).

1. **Follow existing patterns** — New components must use CVA for variants and `cn()` for class merging. Reference existing components in `src/components/`.
2. **Export everything** — Every new component must be re-exported from `src/index.ts`.
3. **No bundling** — This package is consumed via `transpilePackages`. Do not add build steps or bundler config.
4. **No app-specific logic** — Components must be generic. No imports from app packages. Only deps: React, Tailwind utilities, CVA, clsx/tailwind-merge.
5. **forwardRef** — Components that wrap HTML elements must use `React.forwardRef` and forward the ref to the underlying element.
6. **HTML attribute extension** — Component props interfaces must extend relevant HTML attributes (e.g., `interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>`).
7. **Variant typing** — Use CVA's `VariantProps<typeof componentVariants>` to type variant props. Do not manually duplicate variant types.
