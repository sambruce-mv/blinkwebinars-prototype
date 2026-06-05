# How to Add a Database Migration

1. **Edit the schema:**
   ```
   packages/database/prisma/schema.prisma
   ```

2. **Create migration:**
   ```bash
   pnpm --filter @mindvalley-ai-advanced/database db:migrate
   ```
   Enter a descriptive name when prompted (e.g., `add_comments_table`).

3. **Regenerate client:**
   ```bash
   pnpm --filter @mindvalley-ai-advanced/database db:generate
   ```

4. **Update seed data** if needed in `packages/database/prisma/seed.ts`.

5. **Commit** the migration files in `packages/database/prisma/migrations/`.
