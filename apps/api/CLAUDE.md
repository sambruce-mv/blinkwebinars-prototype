# API (NestJS)

## Overview
REST API at `apps/api/`, running on port 3001. Domain-driven structure with repository pattern.

## Rules

See root `CLAUDE.md` for global rules. Additional API rules:

1. **Domain structure is strict** — Every domain must have: `controllers/`, `services/`, `repositories/`, `routes/`, `models/`, `__tests__/`, plus `*.module.ts` at root. Do not deviate.
2. **Repository pattern** — All database access goes through `*.repository.ts`. Services must never import PrismaClient directly.
3. **Protected: auth domain** — `src/domains/auth/` (guards, JWT/Identity Platform services) requires explicit user approval to modify.
4. **Protected: Prisma module** — `src/prisma/` wraps the database package. Do not modify without user approval.
5. **Validation** — Use Zod schemas from `@mindvalley-ai-advanced/shared` via `ZodValidationPipe`. Do not use class-validator or inline validation.
6. **Response envelope** — `TransformInterceptor` wraps responses. Do not manually construct `{ data, meta, error }` in controllers.

## Commands
```bash
pnpm --filter api dev           # Start dev server (watch mode)
pnpm --filter api build         # Build for production
pnpm --filter api test          # Run unit tests
pnpm --filter api test:watch    # Watch mode tests
pnpm --filter api test:cov      # Coverage report
```

## Structure
- `src/domains/` — Each domain is self-contained with subfolders:
  - `controllers/` — REST endpoint handlers
  - `services/` — Business logic
  - `repositories/` — Database queries (Prisma)
  - `routes/` — Route path constants
  - `models/` — DTOs and entities
  - `__tests__/` — Co-located unit tests
  - `*.module.ts` — NestJS module definition (at domain root)
- `src/common/guards/` — AuthGuard (JWT verification), RolesGuard
- `src/common/filters/` — HttpExceptionFilter (error envelope)
- `src/common/interceptors/` — TransformInterceptor (response envelope), LoggingInterceptor
- `src/common/pipes/` — ZodValidationPipe
- `src/common/decorators/` — @CurrentUser, @Roles
- `src/integrations/` — Third-party SDK wrappers (each is a `@Global()` module):
  - `anthropic/` — Anthropic SDK (chat completions)
  - `deepgram/` — Deepgram SDK (speech-to-text, text-to-speech)
  - `openai/` — OpenAI SDK (embeddings)
  - `gcs/` — Google Cloud Storage SDK (file upload, delete, signed URLs)
- `src/prisma/` — PrismaModule wrapping database package

## Domains
- **auth** — Login (email/password, Google OAuth via Identity Platform), register, token refresh, profile. API issues its own JWTs
- **users** — CRUD, admin-only
- **posts** — CRUD with ownership checks
- **documents** — Upload, list, delete (admin-only)
- **search** — Semantic search via Pinecone
- **health** — Health check endpoint

## Adding a New Domain
1. Create folder in `src/domains/new-domain/` with subfolders: `controllers/`, `services/`, `repositories/`, `routes/`, `models/`, `__tests__/`
2. Add `new-domain.module.ts` at the domain root
3. Add controller, service, repository, routes, and models in their respective subfolders
4. Import module in `src/app.module.ts`
5. Add Zod schemas in `packages/shared`
6. Add tests in `__tests__/`

## Adding a New Integration
1. Create folder `src/integrations/<name>/` with: `<name>.module.ts`, `<name>.service.ts`, `<name>.interfaces.ts`, `__tests__/<name>.service.spec.ts`
2. Module: `@Global() @Module` with service as provider + export
3. Service: `@Injectable()` implementing `OnModuleInit`. Read API key from config (`<name>.apiKey`), initialize SDK client, log warning if key missing
4. Expose `isAvailable: boolean` getter; all methods guard with `if (!this.client) throw`
5. Interfaces: re-export SDK types, define option interfaces for public methods
6. Add config entry in `src/config/configuration.ts`
7. Import module in `src/app.module.ts`
8. Add env var to `.env.local.example`
9. Add tests covering: init with/without key, method params, unconfigured errors

## API Prefix
All routes are prefixed with `/api/v1/`. Swagger docs at `/api/docs`.
