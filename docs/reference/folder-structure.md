# Folder Structure Reference

```
mindvalley-ai-advanced/
├── .github/workflows/          CI/CD pipelines
├── apps/
│   ├── api/                    NestJS REST API
│   │   └── src/
│   │       ├── common/         Guards, filters, interceptors, pipes, decorators
│   │       ├── config/         NestJS ConfigModule setup
│   │       ├── integrations/   Third-party SDK wrappers (anthropic, deepgram, openai)
│   │       ├── prisma/         PrismaModule wrapping database package
│   │       └── domains/        Domain modules (auth, users, posts, documents, search, health)
│   │           └── <domain>/
│   │               ├── <domain>.module.ts
│   │               ├── controllers/
│   │               ├── services/
│   │               ├── repositories/
│   │               ├── routes/
│   │               ├── models/
│   │               └── __tests__/
│   ├── web/                    Consumer Next.js app
│   ├── admin/                  Admin Next.js app
│   └── mobile/                 React Native app
├── packages/
│   ├── shared/                 Types, schemas, DTOs, constants
│   ├── database/               Prisma schema + client
│   ├── ui/                     Shared React components
│   ├── eslint-config/          ESLint presets
│   └── typescript-config/      TypeScript presets
├── docker/                     Docker Compose files
├── docs/                       Documentation (Diataxis)
├── scripts/                    Setup and utility scripts
└── turbo.json                  Turborepo pipeline config
```
