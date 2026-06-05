# Mindvalley AI Advanced

A production-grade monorepo for AI-agent-driven development. Ships with auth, CRUD, RAG (Retrieval-Augmented Generation), and an admin dashboard — plus an AI-native workflow that takes features from idea to deployed code.

## What Makes This Different

This isn't just a monorepo template. It includes an **AI-agent development pipeline** built on Claude Code skills:

1. **`/prd`** — Describe a feature idea. The agent conducts a rigorous product discovery conversation, challenging assumptions and demanding specifics until every section of the PRD is fully resolved.
2. **`/build`** — Point the agent at a resolved PRD. It analyzes the codebase, generates a technical implementation plan, and — after your approval — autonomously writes all the code, tests, and wiring following the monorepo's established patterns.

The result: go from "I want a search feature" to a complete, tested, pattern-consistent implementation with a single approval step in between.

### The Workflow

```
Idea → /prd new "search filters" → Discovery conversation → Resolved PRD
                                                                  ↓
                              Built feature ← Autonomous build ← /build search-filters
                              (code + tests)   (with approval)
```

PRDs live in `prd/` with `[UNRESOLVED]` markers for iterative refinement. Builds are tracked in `prd/.builds/` with checkpoint logs for resumability. Both skills support `resume`, `list`, and `status` subcommands.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo + pnpm workspaces |
| API | NestJS (REST, domain-driven) |
| Web Apps | Next.js 15 (App Router) |
| Mobile | React Native (bare) |
| Database | PostgreSQL (Prisma ORM) |
| Cache | Redis |
| Vector DB | Pinecone |
| Auth | Google Identity Platform (API-mediated) |
| Validation | Zod (shared schemas, server-side enforcement) |
| Styling | Tailwind CSS / NativeWind |
| Testing | Jest + Playwright |
| CI/CD | GitHub Actions |
| Deploy | Docker Compose |

## Project Structure

```
apps/
  api/          NestJS REST API (port 3001) — domain-driven with repository pattern
  web/          Consumer Next.js app (port 3000) — App Router + Tailwind
  admin/        Admin dashboard (port 3002) — sidebar layout
  mobile/       React Native app — bare workflow + NativeWind
packages/
  shared/       Types, Zod schemas, DTOs — the cross-boundary contract
  database/     Prisma schema + generated client (PostgreSQL)
  ui/           Shared React UI components (shadcn-inspired)
  eslint-config/
  typescript-config/
prd/            Product Requirements Documents (managed by /prd skill)
  .builds/      Build logs and checkpoints (managed by /build skill)
docs/           Documentation (Diataxis framework)
```

## Quick Start

```bash
# Prerequisites: Node 22+, pnpm 9+, PostgreSQL, Redis, Wukong CLI

git clone <repo-url> && cd mindvalley-ai-advanced
wukong dev config pull   # populate apps/{admin,api,web}/.env.local
./scripts/setup.sh
pnpm dev
```

Or with Docker:

```bash
cd docker && docker compose up
```

**Ports:** API `3001` | Web `3000` | Admin `3002`

## Dev Config (Wukong)

Per-app `.env.local` secrets are managed via **[Wukong CLI](https://github.com/mindvalley/wukong)** (config in `.wukong.toml`). No root `.env` file — secrets are pulled directly into `apps/admin/.env.local`, `apps/api/.env.local`, and `apps/web/.env.local`.

```bash
# Install (first time only)
brew tap mindvalley/wukong && brew install wukong
wukong login

# Pull dev secrets into per-app .env.local files
wukong dev config pull

# Push local .env.local changes to shared config (after adding/changing env vars)
wukong dev config push
```

`wukong dev config pull` writes `.env.local.bak` backups alongside each `.env.local` — both are gitignored. Never commit `.env.local` files; they live exclusively in Wukong.

> **Templated repos:** `.wukong.toml` ships with `{{PROJECT_NAME}}` placeholders. The first run of `./scripts/setup.sh` substitutes them with your repo name (derived from `git remote origin`, falling back to the directory name). After that, verify the Wukong app and `env-<project>` secret namespace exist on the Wukong backend before pulling — if they don't, ask DevOps to provision them.

## Key Commands

```bash
pnpm dev              # Start all apps in dev mode
pnpm build            # Build everything (Turborepo)
pnpm test             # Run all tests
pnpm lint             # Lint all packages (ESLint + prisma-lint)
pnpm typecheck        # Type check all packages
pnpm format           # Format with Prettier

pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run migrations (dev)
pnpm db:seed          # Seed database
pnpm db:reset         # Reset + reseed
```

## Architecture Highlights

- **Domain-driven API** — each domain in `apps/api/src/domains/` is self-contained: controllers, services, repositories, routes, models, and tests
- **Repository pattern** — database access goes through `*.repository.ts`, never directly in services
- **Shared validation** — Zod schemas in `packages/shared/`, enforced server-side via `ZodValidationPipe`
- **API envelope** — all responses wrapped in `{ data, meta?, error }` by `TransformInterceptor`
- **Database boundary** — only `apps/api` may import Prisma; frontends access data through the API
- **API-mediated auth** — Google Identity Platform with API-issued JWTs, verified by `AuthGuard`, user sync to PostgreSQL
- **RAG pipeline** — document upload, embedding with Pinecone, semantic search

## Documentation

See [`/docs/`](./docs/) for full documentation organized by the [Diataxis](https://diataxis.fr/) framework:

- **[Tutorials](./docs/README.md#tutorials)** — Getting started, first CRUD feature, adding endpoints
- **[How-to Guides](./docs/README.md#how-to-guides)** — Migrations, deployment, auth setup, mobile setup
- **[Reference](./docs/README.md#reference)** — API endpoints, env vars, database schema, folder structure
- **[Explanation](./docs/README.md#explanation)** — Architecture decisions, auth flow, RAG pipeline, conventions

AI agents working in this repo should refer to `CLAUDE.md` for rules, conventions, and guardrails.
