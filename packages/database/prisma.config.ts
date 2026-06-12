import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // env() from prisma/config throws if unset, breaking `prisma generate` in CI.
    // process.env with ?? fallback is safe — generate never connects to the DB.
    // https://github.com/prisma/prisma/issues/28590
    url: process.env.DATABASE_URL ?? 'postgresql://localhost:5432/placeholder',
  },
});
