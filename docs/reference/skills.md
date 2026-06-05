# Skills

Claude Code slash commands that automate the product development lifecycle — from idea to working code.

> **Source of truth**: The `.claude/commands/*.md` files are the canonical skill definitions. This document summarizes usage and behavior for quick reference.

---

## Overview

Skills form a pipeline: `/prd` produces specs, `/build` turns them into code.

```
/prd new "feature name"  →  Discovery conversation  →  Resolved PRD (prd/*.md)
                                                              ↓
/build feature-name      →  Technical plan + approval  →  Working code + tests
```

Both skills support resuming interrupted work, listing available items, and checking status.

---

## `/prd` — Active Discovery PRD Tool

Creates and manages Product Requirements Documents through rigorous conversational discovery. Acts as a demanding product strategist — challenges vague language, surfaces hidden assumptions, and demands concrete examples.

### Subcommands

| Command | Description |
|---------|-------------|
| `/prd new <name>` | Start a new PRD with the given working title |
| `/prd resume <name>` | Continue an incomplete PRD from where you left off |
| `/prd list` | Show all PRDs as a tree with resolution status |
| `/prd status` | Aggregate gap analysis across all PRDs |
| `/prd` | Auto-detect: offer to resume the least-resolved PRD, or start new |

### PRD Scopes

| Scope | Description | Sections |
|-------|-------------|----------|
| **Product** | A whole product or major system | Problem, Vision, Users, Core Capabilities, Boundaries, Success Criteria, Open Questions, Epics (8) |
| **Epic** | A large body of work within a product | Purpose, User Stories, Workflows, Boundaries, Dependencies, Success Criteria, Features (7) |
| **Feature** | A single, shippable unit of functionality | Purpose, Behavior, Rules & Logic, Data, Failure Modes, Acceptance Criteria, Open Questions (7) |

### Discovery Conversation

The skill conducts a multi-phase conversation to resolve each section:

1. **Problem Space** — Why should this exist? What's the current pain?
2. **User Understanding** — Who uses this? What's their context and skill level?
3. **Capability Definition** — What does it do? What are the exact workflows and boundaries?
4. **Success & Risk** — How do we measure success? What are the risks?
5. **Decomposition** — Break into epics/features with dependency ordering

Phases flow naturally — the skill circles back when needed and skips ahead when the user provides information early.

### Resolution Tracking

- Each section starts with an `[UNRESOLVED]` marker
- Sections are marked resolved when an engineer reading them would know what to build
- Progress is tracked in frontmatter: `resolution: 3/7`
- Status transitions: `draft` → `discovery` → `resolved`

### File Structure

```
prd/
  index.md                    # Auto-maintained registry of all PRDs
  product-name.md             # Product-scope PRD
  product-name/
    epic-one.md               # Epic under product
    epic-one/
      feature-a.md            # Feature under epic
```

### PRD Frontmatter

```yaml
---
title: "Feature Name"
slug: "feature-name"
scope: feature
status: discovery
parent: product-name/epic-one.md
children: []
created: 2026-02-15
updated: 2026-02-15
resolution: 5/7
---
```

---

## `/build` — Agentic Builder from Feature PRDs

Reads a fully-resolved feature PRD, generates a technical implementation plan, and — after approval — autonomously writes all code, tests, and wiring following the monorepo's established patterns.

### Subcommands

| Command | Description |
|---------|-------------|
| `/build <name>` | Start a new build from a resolved feature PRD |
| `/build resume` | Resume an interrupted build from its checkpoint log |
| `/build list` | Show all buildable (fully resolved) feature PRDs |
| `/build status` | Show current/recent build progress |
| `/build` | Auto-detect: offer to resume active build, or show buildable PRDs |

### Build Phases

#### Phase 1: Readiness Check
- Locates the PRD (fuzzy-matches against `prd/` filenames)
- Validates scope is `feature` (epics/products are too large)
- Validates all sections are resolved (no `[UNRESOLVED]` markers)

#### Phase 2: Codebase Analysis
- Reads `CLAUDE.md` files for rules and conventions
- Determines affected areas (database, shared, API, web, admin)
- Reads neighboring files to learn existing patterns
- Searches for reusable code

#### Phase 3: Technical Plan
Generates a structured plan with:
- Affected areas and prerequisites
- Implementation steps grouped by dependency layer (database → shared → API → frontend → tests)
- Testing strategy and verification steps
- Suggested conventional commit message

**The plan requires explicit user approval before any code is written.**

#### Phase 4: Autonomous Build
- Creates a checkpoint log at `prd/.builds/<slug>.build.md`
- Executes each step sequentially, signaling progress
- Reads every file before modifying (never blind-writes)
- Stops on blockers and asks for guidance
- Runs `pnpm turbo build` and `pnpm turbo test` to verify

#### Phase 5: Completion
- Stages created/modified files with `git add`
- Shows summary (files created, modified, tests passing)
- Suggests a conventional commit message
- Marks the PRD as `build-status: built`

### Code Placement Rules

The build follows strict placement rules matching the monorepo architecture:

| Component | Location | Naming |
|-----------|----------|--------|
| Prisma model | `packages/database/prisma/schema.prisma` | PascalCase singular |
| Shared types | `packages/shared/src/types/{domain}.ts` | Interfaces + enums |
| Zod schemas | `packages/shared/src/schemas/{domain}.schema.ts` | camelCase schema names |
| Shared DTOs | `packages/shared/src/dto/{domain}.dto.ts` | PascalCase `*ResponseDto` |
| API module | `apps/api/src/domains/{domain}/{domain}.module.ts` | Register in AppModule |
| API controller | `apps/api/src/domains/{domain}/controllers/` | @UseGuards, @UsePipes |
| API service | `apps/api/src/domains/{domain}/services/` | Inject Repository |
| API repository | `apps/api/src/domains/{domain}/repositories/` | Inject PrismaService |
| API routes | `apps/api/src/domains/{domain}/routes/` | Const object |
| API DTOs | `apps/api/src/domains/{domain}/models/` | @ApiProperty |
| API tests | `apps/api/src/domains/{domain}/__tests__/` | Jest + TestingModule |
| Web page | `apps/web/src/app/{route}/page.tsx` | App Router convention |
| Web component | `apps/web/src/components/{feature}/` | Named export |
| Web hook | `apps/web/src/hooks/use-{name}.ts` | TanStack Query |

### Build Safety Rules

- No new production dependencies without asking
- Database schema and auth changes require explicit approval
- Tests are required for every new service and controller
- Barrel exports (`index.ts`) are always updated
- Only the API layer may import Prisma

### Resume & Recovery

Builds can be interrupted and resumed at any time:
- Build progress is tracked in `prd/.builds/<slug>.build.md`
- Each step is checkpointed — resume picks up at the last incomplete step
- Blockers are recorded in the build log for context when resuming
