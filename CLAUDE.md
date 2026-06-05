# Mindvalley AI Advanced

## Architecture

Turborepo monorepo with pnpm workspaces. Node 22 LTS.

### Apps
- `apps/api` — NestJS REST API (port 3001), domain-driven structure
- `apps/web` — Next.js 15 consumer app (port 3000), App Router + Tailwind
- `apps/admin` — Next.js 15 admin dashboard (port 3002), sidebar layout
- `apps/mobile` — Bare React Native + NativeWind

### Packages
- `packages/shared` — Shared types, Zod schemas, DTOs, constants
- `packages/database` — Prisma schema + generated client (PostgreSQL)
- `packages/ui` — Shared React UI components (shadcn-inspired)
- `packages/typescript-config` — Shared tsconfig presets
- `packages/eslint-config` — Shared ESLint configs

## Rules

Global rules for all AI agents working in this monorepo.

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
    - Auth: `apps/api/src/common/guards/`, `apps/api/src/domains/auth/services/`
    - Database schema: `packages/database/prisma/schema.prisma`, `packages/database/prisma/migrations/`
11. **Database boundary** — Only `apps/api` may import `@mindvalley-ai-advanced/database` or `@prisma/client`. Frontend apps (`web`, `admin`, `mobile`) and shared packages (`shared`, `ui`) must access data through the API. Use `@mindvalley-ai-advanced/shared` for types that cross the API boundary.
12. **Env/secrets** — May read `.env` for debugging. Never commit `.env` files or log secret values. New env vars must be added to `.env.local.example`.
13. **Documentation** — Always update relevant `CLAUDE.md` and `docs/` files when changing code structure or behavior.
14. **TypeScript: no `any`** — Avoid `any`. Prefer proper types, `unknown` with type narrowing, or generics. `any` is acceptable only in edge cases (e.g., third-party type gaps).
15. **TypeScript: props typing** — Use `interface` for component props (`interface FooProps {}`). Use `type` for unions, intersections, and Zod-inferred types (`type Status = z.infer<typeof statusSchema>`).
16. **TypeScript: return types** — Let TypeScript infer return types for React components and hooks. Add explicit return types only on public API functions and shared utilities.
17. **React anti-patterns** — Do not use: array index as `key` in dynamic lists, inline object/array/function literals in JSX props of memoized children, direct DOM manipulation (`document.querySelector`), string refs.

## Security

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

## Skills

- **`/prd`** — Active discovery PRD tool. Creates, imports, and manages Product Requirements Documents in `prd/` through rigorous conversational discovery. Supports `new`, `import`, `resume`, `review`, `list`, and `status` subcommands. PRDs use `[UNRESOLVED]` markers for iterative refinement and a product → epic → feature hierarchy. The `review` subcommand evaluates any directory of markdown docs against six quality dimensions (Problem Clarity, User Specificity, Behavioral Precision, Boundaries & Edge Cases, Measurability, Decomposition) and offers targeted improvement through discovery conversation.
- **`/design`** — Design system engineer. Integrates external design systems from three source types (GitHub repo, live website, markdown spec) into the monorepo's `globals.css` token architecture through active discovery conversation. Understands the source's design language and intent, maps it to existing token slots, and applies changes. Supports `repo <url>`, `site <url>`, `spec <path>`, `apply [<name>]`, and `status` subcommands. Analysis state is tracked in `design/`.
- **`/build`** — Agentic builder from feature PRDs. Reads a fully-resolved feature PRD, generates a technical implementation plan for approval, then autonomously writes code, tests, and wiring following monorepo patterns. Supports `<prd-name>`, `resume`, `list`, and `status` subcommands. Build progress is tracked in `prd/.builds/`.

## Commands

```bash
pnpm dev              # Start all apps in dev mode
pnpm build            # Build everything
pnpm test             # Run all tests
pnpm lint             # Lint all packages (ESLint + prisma-lint)
pnpm typecheck        # Type check all packages
pnpm format           # Format all files with Prettier

# Database
pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run migrations (dev)
pnpm db:seed          # Seed database
pnpm db:reset         # Reset + reseed database

# Filter to specific app/package
pnpm --filter api dev
pnpm --filter web build
pnpm --filter @mindvalley-ai-advanced/database db:generate
```

## Conventions

- **API domains**: Each domain in `apps/api/src/domains/` is self-contained with subfolders (`controllers/`, `services/`, `repositories/`, `routes/`, `models/`, `__tests__/`) and a module file at the root
- **Validation**: Zod schemas in `packages/shared`, validated via ZodValidationPipe in API
- **API responses**: All wrapped in `{ data, meta?, error }` envelope by TransformInterceptor
- **Auth**: API-mediated auth via Google Identity Platform. API issues its own JWTs (access + refresh tokens), verified by AuthGuard. Users synced to PostgreSQL
- **Repository pattern**: Database access goes through `*.repository.ts`, not directly in services
- **Tests**: Co-located in `__tests__/` folders within each domain
- **UI components**: Shared via `packages/ui`, consumed with `transpilePackages` in Next.js apps
- **Styling**: Tailwind CSS v4 with CSS-first configuration (`@theme inline` in `globals.css`, no JS config). Mobile still uses Tailwind v3 via NativeWind
- **Integrations**: Third-party SDKs wrapped in `@Global()` modules under `apps/api/src/integrations/` (Anthropic, Deepgram, GCS, OpenAI). Each has `OnModuleInit` lifecycle, `isAvailable` guard, and config-based API key. See `apps/api/CLAUDE.md` for the pattern
- **Prisma schema linting**: Naming conventions enforced by `prisma-lint` — see `packages/database/.prismalintrc.json` for rules

## Key Files

- `turbo.json` — Task pipeline configuration
- `pnpm-workspace.yaml` — Workspace package definitions
- `packages/database/prisma/schema.prisma` — Database schema
- `packages/database/prisma.config.ts` — Prisma CLI config (datasource URL, migrations, seed)
- `apps/api/src/app.module.ts` — API module imports
- `apps/api/src/main.ts` — API bootstrap + Swagger
- `apps/api/src/integrations/` — Third-party SDK modules (Anthropic, Deepgram, GCS, OpenAI)
- `apps/api/src/config/configuration.ts` — Nested config (API keys, database, Redis, etc.)
- `packages/shared/src/schemas/` — Zod validation schemas
- `packages/database/.prismalintrc.json` — Prisma schema lint rules

## Database Models

- **User**: id, email, displayName, photoUrl, role (USER/ADMIN), authProvider (EMAIL/GOOGLE/APPLE), firebaseUid
- **Post**: id, title, content, status (DRAFT/PUBLISHED/ARCHIVED/FLAGGED), authorId
- **Document**: id, title, fileName, fileUrl, mimeType, status (PENDING/PROCESSING/READY/FAILED), pineconeIds, uploadedById

## Dev Config (Wukong)

Per-app `.env.local` secrets are managed via **Wukong CLI** (config in `.wukong.toml`). Wukong pulls into `apps/admin/.env.local`, `apps/api/.env.local`, and `apps/web/.env.local` — there is no root `.env` file.

- `wukong dev config pull` — pull dev secrets → per-app `.env.local` files (creates `.env.local.bak` backups of any existing files — these are gitignored)
- `wukong dev config push` — push local `.env.local` changes back to shared config
- **Always ask user before running either command** (they overwrite shared config and may prompt for a password)
- **When any `.env.local` is missing or stale** (fresh clone, missing env vars, app failing to start), proactively ask: "The app `.env.local` files look missing/outdated. Want me to run `wukong dev config pull` to pull the latest dev config? (It may ask for your password.)" — only run after confirmation.
- **When you add, remove, or change any env variable in a `.env.local`**, ask: "Want me to run `wukong dev config push` so the team gets these changes?"
- Never commit `.env.local` (or `.env.local.bak`) — they are sourced exclusively via Wukong and already gitignored
- If `wukong` is not installed: **run the install for the user** (`brew tap mindvalley/wukong && brew install wukong`). Then tell them to run `! wukong login` themselves (it's interactive and needs their credentials). Once they confirm they're logged in, run `wukong dev config pull` for them.

## Environment Variables

See `.env.local.example` in each app for required variables.
