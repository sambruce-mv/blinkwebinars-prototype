# Architecture

## Monorepo Structure

This project uses Turborepo with pnpm workspaces. The monorepo is organized into two top-level directories:

- **`apps/`** — Deployable applications (API, web, admin, mobile)
- **`packages/`** — Shared libraries consumed by apps

## Design Principles

1. **Domain-driven API**: Each API domain (auth, users, posts, etc.) is self-contained with its own module, controller, service, repository, and tests.

2. **Repository pattern**: Database access is abstracted behind repository classes, keeping services focused on business logic.

3. **Shared validation**: Zod schemas live in `packages/shared` and are used by both API (via ZodValidationPipe) and frontend (form validation).

4. **Consistent API responses**: All API responses are wrapped in `{ data, meta?, error }` by the TransformInterceptor.

5. **Type safety across boundaries**: TypeScript types from `packages/shared` ensure type consistency between API and clients.

6. **Integration modules**: Third-party SDKs (Anthropic, Deepgram, OpenAI) are wrapped in `@Global()` NestJS modules under `apps/api/src/integrations/`. Each module initializes its client on startup via `OnModuleInit`, reads credentials from the nested config (`<service>.apiKey`), and exposes an `isAvailable` getter for graceful degradation when keys are absent.

## Technology Choices

- **NestJS** for the API: Strong TypeScript support, dependency injection, decorators for clean routing
- **Next.js 15** for web apps: App Router for server components, standalone output for Docker
- **React Native (bare)** for mobile: Full native access without Expo limitations
- **Prisma** for database: Type-safe ORM with migration support
- **Google Identity Platform**: API-mediated authentication with email/password and Google Sign-In
