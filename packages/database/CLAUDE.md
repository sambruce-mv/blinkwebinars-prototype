# Database Package

## Overview
Prisma schema and client at `packages/database/`. PostgreSQL database.

## Rules

See root `CLAUDE.md` for global rules. Additional database rules:

1. **Protected area** — `prisma/schema.prisma` and `prisma/migrations/` require explicit user approval before modification.
2. **Migration workflow** — After approved schema changes: run `db:migrate` then `db:generate`. Update `prisma/seed.ts` if new models need seed data.
3. **API-only consumer** — Only `apps/api` may import from this package. Frontend apps and shared packages must access data through the API and use `@mindvalley-ai-advanced/shared` for types.
4. **Schema conventions** — Models: `PascalCase` singular. Fields: `camelCase`. Enum values: `UPPER_SNAKE_CASE`. Enforced by `prisma-lint` (see `.prismalintrc.json`).

## Commands
```bash
pnpm --filter @mindvalley-ai-advanced/database db:generate    # Generate Prisma client
pnpm --filter @mindvalley-ai-advanced/database db:migrate     # Create/run migration
pnpm --filter @mindvalley-ai-advanced/database db:seed        # Seed database
pnpm --filter @mindvalley-ai-advanced/database db:reset       # Reset + reseed
pnpm --filter @mindvalley-ai-advanced/database db:studio      # Open Prisma Studio
pnpm --filter @mindvalley-ai-advanced/database lint           # Lint Prisma schema
```

## Schema
- `prisma/schema.prisma` — User, Post, Document models with enums
- `prisma/seed.ts` — Seed data (admin user, regular user, sample posts)

## Exports
- `PrismaClient` — The Prisma client class
- `prisma` — Singleton PrismaClient instance
- `PrismaPg` — PostgreSQL adapter (re-exported from `@prisma/adapter-pg`)
- All generated types (User, Post, Document, Role, etc.)

## prisma-lint Rules

Configured in `.prismalintrc.json`. Runs automatically as part of `pnpm lint`.

| Rule | Enforces |
|------|----------|
| `model-name-pascal-case` | Models are PascalCase |
| `model-name-grammatical-number` | Models are singular (User not Users) |
| `model-name-mapping-snake-case` | Every model has `@@map("plural_snake_case")` |
| `field-name-camel-case` | Fields are camelCase |
| `enum-name-pascal-case` | Enum names are PascalCase |
| `enum-value-case` | Enum values are UPPER_SNAKE_CASE |
| `require-field` | Every model has id, createdAt, updatedAt |
| `require-field-type` | id=String, createdAt/updatedAt=DateTime |
| `require-field-index` | Relation fields have `@@index` |
| `field-order` | id first, timestamps last |

## Adding Models
1. Edit `prisma/schema.prisma`
2. Run `pnpm --filter @mindvalley-ai-advanced/database lint` to check schema conventions
3. Run `pnpm --filter @mindvalley-ai-advanced/database db:migrate` to create migration
4. Run `pnpm --filter @mindvalley-ai-advanced/database db:generate` to regenerate client
5. Update seed data if needed
