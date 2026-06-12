import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'node_modules/@mindvalley-ai-advanced/database/prisma/schema.prisma',
  migrations: {
    path: 'node_modules/@mindvalley-ai-advanced/database/prisma/migrations',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
