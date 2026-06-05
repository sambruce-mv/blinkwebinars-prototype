# Turbo Pipeline Reference

Defined in `turbo.json`:

| Task | Depends On | Cached | Description |
|------|-----------|--------|-------------|
| build | ^build | Yes | Build all packages |
| dev | — | No | Start dev servers |
| lint | ^build | Yes | Run ESLint + prisma-lint |
| lint:fix | ^build | Yes | Fix ESLint issues |
| test | ^build | Yes | Run tests |
| test:watch | — | No | Watch mode tests |
| typecheck | ^build | Yes | TypeScript type check |
| clean | — | No | Clean build artifacts |
| db:generate | — | No | Generate Prisma client |
| db:migrate | — | No | Run database migrations |
| db:seed | — | No | Seed database |
| db:reset | — | No | Reset database |

## Build Order
```
typescript-config, eslint-config  (no deps)
    ↓
shared, database                  (depend on configs)
    ↓
ui, api                           (depend on shared/database)
    ↓
web, admin, mobile                (depend on ui/shared)
```
