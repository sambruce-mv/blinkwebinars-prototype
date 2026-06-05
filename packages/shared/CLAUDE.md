# Shared Package

## Overview
Shared types, Zod schemas, DTOs, and constants at `packages/shared/`.

## Rules

See root `CLAUDE.md` for global rules. Additional shared package rules:

1. **Follow existing patterns** — Types in `src/types/`, Zod schemas in `src/schemas/`, DTOs in `src/dto/`, constants in `src/constants/`. No new top-level directories.
2. **Barrel exports** — Every new file must be re-exported from the appropriate `index.ts`.
3. **Zod is source of truth** — Define Zod schema first, then infer TypeScript type via `z.infer<>`. Do not maintain separate schema and type that can drift.
4. **No runtime deps** — Only Zod is acceptable as a runtime dependency. Adding others requires user approval.

## Structure
- `src/types/` — TypeScript interfaces (User, Post, Document, Auth, API)
- `src/schemas/` — Zod validation schemas (auth, post, document, common)
- `src/dto/` — Request/response DTOs (PostResponseDto, SearchResultDto, etc.)
- `src/constants/` — Roles, API route paths

## Usage
```tsx
import { User, PostStatus, createPostSchema, API_ROUTES } from '@mindvalley-ai-advanced/shared';
```

## Adding Types
1. Add interface to appropriate file in `src/types/`
2. Add Zod schema in `src/schemas/` if it needs validation
3. Add DTO in `src/dto/` for API response shapes
4. Re-export from barrel files (index.ts)
